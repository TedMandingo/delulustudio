import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { IconButton } from '../components/ui/IconButton';
import { Icon } from '../components/icons/Icon';
import { INVOICE_TEMPLATES, TemplateThumbnail } from '../components/invoice/InvoiceTemplates';
import { radius, shadow } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { Invoice, InvoiceLineItem, InvoicePaymentRecord } from '../types/monodesk';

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

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    style={{
      width: 36,
      height: 20,
      borderRadius: 999,
      border: 'none',
      padding: 2,
      backgroundColor: checked ? 'var(--blue-ribbon)' : 'var(--gray4)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: checked ? 'flex-end' : 'flex-start',
      cursor: 'pointer',
      transition: 'background-color 140ms ease',
      flexShrink: 0,
    }}
  >
    <span
      style={{
        width: 16,
        height: 16,
        borderRadius: 999,
        backgroundColor: '#FFFFFF',
        boxShadow: '0 1px 2px rgba(0,0,0,0.18)',
      }}
    />
  </button>
);

export const InvoiceEditorPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const invoices = useAppStore((s) => s.invoices);
  const clients = useAppStore((s) => s.clients).filter((c) => !c.archived);
  const projects = useAppStore((s) => s.projects).filter((p) => !p.archived);
  const proposals = useAppStore((s) => s.proposals).filter((p) => !p.archived);
  const branding = useAppStore((s) => s.branding);
  const defaultCurrency = useAppStore((s) => s.defaultCurrency);
  const defaultTaxRate = useAppStore((s) => s.defaultTaxRate);
  const itemLibrary = useAppStore((s) => s.itemLibrary);
  const userEmail = useAppStore((s) => s.userEmail);

  const addInvoice = useAppStore((s) => s.addInvoice);
  const updateInvoice = useAppStore((s) => s.updateInvoice);
  const archiveInvoice = useAppStore((s) => s.archiveInvoice);
  const setDefaultCurrency = useAppStore((s) => s.setDefaultCurrency);
  const setDefaultTaxRate = useAppStore((s) => s.setDefaultTaxRate);
  const addToItemLibrary = useAppStore((s) => s.addToItemLibrary);
  const addToast = useAppStore((s) => s.addToast);

  const existing = id ? invoices.find((inv) => inv.id === id) : undefined;

  const [draftId, setDraftId] = useState<string | null>(existing?.id ?? null);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [clientId, setClientId] = useState(existing?.clientId ?? '');
  const [projectId, setProjectId] = useState(existing?.projectId ?? '');
  const [status, setStatus] = useState<Invoice['status']>(existing?.status ?? 'Draft');
  const [recurring, setRecurring] = useState(existing?.recurring ?? false);
  const [templateId, setTemplateId] = useState<number>(existing?.templateId ?? 1);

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
    existing?.dueDate ?? new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [currency, setCurrency] = useState(existing?.currency ?? defaultCurrency ?? 'USD');

  // Line items
  const [items, setItems] = useState<InvoiceLineItem[]>(
    existing?.items ?? [{ id: 'ii_1', description: 'Untitled item', details: '', qty: 1, rate: 0 }]
  );

  // Discount & Tax
  const [discountEnabled, setDiscountEnabled] = useState(existing?.discountEnabled ?? false);
  const [discountRate, setDiscountRate] = useState(String(existing?.discountRate ?? 10));
  const [taxEnabled, setTaxEnabled] = useState(
    existing?.taxEnabled ?? (existing ? existing.taxRate > 0 : false)
  );
  const [taxRate, setTaxRate] = useState(String(existing?.taxRate ?? defaultTaxRate ?? 8));

  // Part payment
  const [partPaymentEnabled, setPartPaymentEnabled] = useState(existing?.partPaymentEnabled ?? false);
  const [partPaymentPercent, setPartPaymentPercent] = useState(String(existing?.partPaymentPercent ?? 50));

  // Payments received
  const [paymentsReceived, setPaymentsReceived] = useState<InvoicePaymentRecord[]>(
    existing?.paymentsReceived ?? []
  );

  // How to pay
  const [bankTransferEnabled, setBankTransferEnabled] = useState(
    existing?.bankTransferEnabled ?? existing?.paymentMethod === 'Bank Transfer'
  );
  const [bankDetails, setBankDetails] = useState(
    existing?.bankDetails ?? 'Routing: 021000021 · Account: •••• 4821'
  );
  const [paypalEnabled, setPaypalEnabled] = useState(
    existing?.paypalEnabled ?? existing?.paymentMethod === 'PayPal'
  );
  const [paypalEmail, setPaypalEmail] = useState(existing?.paypalEmail ?? userEmail ?? '');

  // Notes & terms
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [terms, setTerms] = useState(existing?.terms ?? '');
  const [accentColor, setAccentColor] = useState(existing?.accentColor ?? branding.brandColor ?? '#1c64f5');

  // UI Popovers/Modals
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [coworkerActive, setCoworkerActive] = useState(false);
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [proposalModalOpen, setProposalModalOpen] = useState(false);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);

  const handleClientSelect = (nextClientId: string) => {
    setClientId(nextClientId);
    const client = clients.find((c) => c.id === nextClientId);
    if (client) {
      setBillToName(client.contactName);
      setBillToCompany(client.name);
      setBillToEmail(client.contactEmail);
    }
  };

  const buildPayload = (
    nextStatus?: Invoice['status'],
    nextRecurring?: boolean
  ): Omit<Invoice, 'id' | 'archived'> => ({
    clientId: clientId || clients[0]?.id || 'c1',
    projectId: projectId || undefined,
    title: title || number,
    number,
    templateId,
    status: nextStatus ?? status,
    currency,
    taxRate: taxEnabled ? Number(taxRate) || 0 : 0,
    items,
    paymentMethod: paypalEnabled && !bankTransferEnabled ? 'PayPal' : 'Bank Transfer',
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
    discountEnabled,
    discountRate: Number(discountRate) || 0,
    taxEnabled,
    partPaymentEnabled,
    partPaymentPercent: Number(partPaymentPercent) || 50,
    paymentsReceived,
    bankTransferEnabled,
    bankDetails,
    paypalEnabled,
    paypalEmail,
    notes,
    terms,
    accentColor,
  });

  const persistInvoice = (nextStatus?: Invoice['status'], nextRecurring?: boolean): Invoice => {
    const payload = buildPayload(nextStatus, nextRecurring);
    if (draftId) {
      updateInvoice(draftId, payload);
      return { ...payload, id: draftId, archived: false };
    }
    const created = addInvoice(payload);
    setDraftId(created.id);
    return created;
  };

  useEffect(() => {
    if (!draftId) return;
    updateInvoice(draftId, buildPayload());
  }, [
    draftId,
    clientId,
    projectId,
    title,
    number,
    templateId,
    status,
    currency,
    taxEnabled,
    taxRate,
    discountEnabled,
    discountRate,
    partPaymentEnabled,
    partPaymentPercent,
    paymentsReceived,
    bankTransferEnabled,
    bankDetails,
    paypalEnabled,
    paypalEmail,
    notes,
    terms,
    accentColor,
    items,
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
  const discountNum = discountEnabled ? Number(discountRate) || 0 : 0;
  const discountAmount = (subtotal * discountNum) / 100;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const taxNum = taxEnabled ? Number(taxRate) || 0 : 0;
  const taxAmount = (discountedSubtotal * taxNum) / 100;
  const total = discountedSubtotal + taxAmount;
  const paidTotal = paymentsReceived.reduce((s, p) => s + p.amount, 0);
  const balanceDue = Math.max(0, total - paidTotal);
  const depositPct = partPaymentEnabled ? Number(partPaymentPercent) || 50 : 100;
  const depositDue = (balanceDue * depositPct) / 100;

  const activeTemplateDef = INVOICE_TEMPLATES.find((t) => t.id === templateId) ?? INVOICE_TEMPLATES[0];
  const tplName = activeTemplateDef.name;
  const isDarkTpl = tplName === 'Dark';
  const isCenteredTpl = tplName === 'Centered' || tplName === 'Classic' || tplName === 'Editorial';
  const isBannerTpl = tplName === 'Gradient' || tplName === 'Bold' || tplName === 'Two-tone' || tplName === 'Corporate';
  const paperBg = isDarkTpl ? '#15181C' : tplName === 'Pastel' ? '#EEF2FF' : '#FFFFFF';
  const paperFg = isDarkTpl ? '#FFFFFF' : '#161616';
  const paperMuted = isDarkTpl ? 'rgba(255,255,255,0.6)' : '#737373';
  const paperRule = isDarkTpl ? 'rgba(255,255,255,0.12)' : 'rgba(22,22,22,0.08)';
  const paperHeaderBg =
    tplName === 'Gradient'
      ? `linear-gradient(135deg, ${accentColor} 0%, #4361FF 100%)`
      : tplName === 'Bold'
        ? accentColor
        : tplName === 'Two-tone'
          ? '#161616'
          : tplName === 'Corporate'
            ? '#F1F4F8'
            : 'transparent';

  const updateItem = (itemId: string, patch: Partial<InvoiceLineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `ii_${Date.now()}`, description: '', details: '', qty: 1, rate: 0 },
    ]);
  };

  const removeItem = (itemId: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== itemId));
  };

  const addPaymentRecord = () => {
    setPaymentsReceived((prev) => [
      ...prev,
      {
        id: `pay_${Date.now()}`,
        amount: Math.round(balanceDue > 0 ? balanceDue / 2 : 500),
        date: new Date().toISOString().slice(0, 10),
      },
    ]);
  };

  const filteredProjects = clientId ? projects.filter((p) => p.clientId === clientId) : projects;

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 80px)',
        height: 'calc(100vh - 80px)',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--background)',
        borderRadius: 14,
        backgroundImage:
          'radial-gradient(ellipse 46% 32% at 92% 0%, rgba(209, 255, 110, 0.28) 0%, rgba(28, 100, 245, 0.06) 45%, transparent 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Top-right Co-worker pill row */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '8px 18px 0' }}>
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
          style={{ backgroundColor: 'var(--surface-white)', borderColor: 'transparent', height: 40 }}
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
          <Button size="md" leadingIcon="Send" onClick={() => setShareMenuOpen((o) => !o)}>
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
          gridTemplateColumns: 'minmax(280px, 316px) 1fr',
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
            paddingBottom: 32,
          }}
        >
          {/* 1. Linked to */}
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

          {/* 2. Your business */}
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

          {/* 3. Billing details */}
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

          {/* 4. Bill to */}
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

          {/* 5. Invoice details */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Invoice details</div>
            <Input label="Invoice number" value={number} onChange={(e) => setNumber(e.target.value)} />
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
              style={underlineLinkBtnStyle}
            >
              Save as default currency
            </button>
          </Card>

          {/* 6. Line items */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ ...typography.labelSmall }}>Line items</div>

            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--hairline)',
                }}
              >
                <Input
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  placeholder="Item"
                />
                <Input
                  value={item.details ?? ''}
                  onChange={(e) => updateItem(item.id, { details: e.target.value })}
                  placeholder="Description (optional)"
                />
                <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr 28px 28px', gap: 6, alignItems: 'center' }}>
                  <Input
                    type="number"
                    min={0}
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, { qty: Number(e.target.value) || 0 })}
                    placeholder="Qty"
                  />
                  <Input
                    type="number"
                    min={0}
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, { rate: Number(e.target.value) || 0 })}
                    placeholder="Rate"
                  />
                  <IconButton
                    icon="Trash2"
                    label="Delete line item"
                    size={28}
                    iconSize={15}
                    disabled={items.length <= 1}
                    onClick={() => removeItem(item.id)}
                  />
                  <IconButton
                    icon="Tag"
                    label="Save item to library"
                    size={28}
                    iconSize={15}
                    onClick={() =>
                      addToItemLibrary({
                        name: item.description || 'Untitled item',
                        description: item.details ?? '',
                        rate: item.rate,
                      })
                    }
                  />
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Button
                size="sm"
                variant="secondary"
                leadingIcon="Plus"
                onClick={addItem}
                style={{ backgroundColor: 'var(--surface-tint)', borderColor: 'transparent' }}
              >
                Add line item
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leadingIcon="BookOpen"
                onClick={() => setLibraryModalOpen(true)}
                style={{ backgroundColor: 'var(--surface-tint)', borderColor: 'transparent' }}
              >
                Add from library
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leadingIcon="FileText"
                onClick={() => setProposalModalOpen(true)}
                style={{ backgroundColor: 'var(--surface-tint)', borderColor: 'transparent' }}
              >
                Add from proposal
              </Button>
            </div>
          </Card>

          {/* 7. Discount & tax */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Discount &amp; tax</div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ ...typography.bodySmall, fontWeight: 600 }}>Discount</span>
              <ToggleSwitch
                checked={discountEnabled}
                onChange={setDiscountEnabled}
                label="Toggle discount"
              />
            </div>
            {discountEnabled && (
              <Input
                label="Discount (%)"
                type="number"
                min={0}
                max={100}
                value={discountRate}
                onChange={(e) => setDiscountRate(e.target.value)}
              />
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ ...typography.bodySmall, fontWeight: 600 }}>Tax</span>
              <ToggleSwitch checked={taxEnabled} onChange={setTaxEnabled} label="Toggle tax" />
            </div>
            {taxEnabled && (
              <Input
                label="Tax (%)"
                type="number"
                min={0}
                max={100}
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
            )}

            <button
              type="button"
              onClick={() => setDefaultTaxRate(Number(taxRate) || 0)}
              style={underlineLinkBtnStyle}
            >
              Save as default tax
            </button>
          </Card>

          {/* 8. Part payment */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Part payment</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ ...typography.bodySmall, fontWeight: 600 }}>
                Bill a deposit / milestone now
              </span>
              <ToggleSwitch
                checked={partPaymentEnabled}
                onChange={setPartPaymentEnabled}
                label="Toggle part payment"
              />
            </div>
            {partPaymentEnabled && (
              <Input
                label="Deposit (%)"
                type="number"
                min={1}
                max={99}
                value={partPaymentPercent}
                onChange={(e) => setPartPaymentPercent(e.target.value)}
              />
            )}
          </Card>

          {/* 9. Payments received */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Payments received</div>
            {paymentsReceived.map((pay) => (
              <div key={pay.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 28px', gap: 6, alignItems: 'center' }}>
                <Input
                  type="number"
                  min={0}
                  value={pay.amount}
                  onChange={(e) =>
                    setPaymentsReceived((prev) =>
                      prev.map((p) =>
                        p.id === pay.id ? { ...p, amount: Number(e.target.value) || 0 } : p
                      )
                    )
                  }
                  placeholder="Amount"
                />
                <Input
                  type="date"
                  value={pay.date}
                  onChange={(e) =>
                    setPaymentsReceived((prev) =>
                      prev.map((p) => (p.id === pay.id ? { ...p, date: e.target.value } : p))
                    )
                  }
                />
                <IconButton
                  icon="Trash2"
                  label="Remove payment"
                  size={28}
                  iconSize={14}
                  onClick={() =>
                    setPaymentsReceived((prev) => prev.filter((p) => p.id !== pay.id))
                  }
                />
              </div>
            ))}
            <Button
              size="sm"
              variant="secondary"
              leadingIcon="Plus"
              onClick={addPaymentRecord}
              style={{ backgroundColor: 'var(--surface-tint)', borderColor: 'transparent' }}
            >
              Add payment
            </Button>
          </Card>

          {/* 10. How to pay */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>How to pay</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ ...typography.bodySmall, fontWeight: 600 }}>Bank transfer</span>
              <ToggleSwitch
                checked={bankTransferEnabled}
                onChange={setBankTransferEnabled}
                label="Toggle bank transfer"
              />
            </div>
            {bankTransferEnabled && (
              <Input
                value={bankDetails}
                onChange={(e) => setBankDetails(e.target.value)}
                placeholder="Bank / routing / IBAN"
              />
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ ...typography.bodySmall, fontWeight: 600 }}>PayPal</span>
              <ToggleSwitch
                checked={paypalEnabled}
                onChange={setPaypalEnabled}
                label="Toggle PayPal"
              />
            </div>
            {paypalEnabled && (
              <Input
                type="email"
                value={paypalEmail}
                onChange={(e) => setPaypalEmail(e.target.value)}
                placeholder="PayPal email or @handle"
              />
            )}
          </Card>

          {/* 11. Notes & terms */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ ...typography.labelSmall }}>Notes &amp; terms</div>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes shown on the invoice (thanks, payment window, etc.)"
              style={{ minHeight: 72 }}
            />
            <Textarea
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              placeholder="Terms (late fees, invoice number with payment, etc.)"
              style={{ minHeight: 72 }}
            />
          </Card>

          {/* 12. Design */}
          <Card padding={14} cardRadius={radius.lg} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ ...typography.labelSmall }}>Design</div>
              <Button
                size="sm"
                variant="secondary"
                leadingIcon="LayoutGrid"
                onClick={() => setTemplatesModalOpen(true)}
                style={{ backgroundColor: 'var(--surface-tint)', borderColor: 'transparent', height: 28 }}
              >
                Browse all
              </Button>
            </div>

            {/* Horizontal scrollable carousel of all 20 named templates */}
            <div
              style={{
                display: 'flex',
                gap: 10,
                overflowX: 'auto',
                paddingBottom: 10,
              }}
            >
              {INVOICE_TEMPLATES.map((tpl) => (
                <TemplateThumbnail
                  key={tpl.id}
                  template={tpl}
                  accentColor={accentColor}
                  selected={templateId === tpl.id}
                  onClick={() => setTemplateId(tpl.id)}
                />
              ))}
            </div>

            {/* Accent color swatch + hex */}
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
                width: 'fit-content',
              }}
            >
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                aria-label="Invoice accent color"
                style={{ width: 24, height: 24, borderRadius: 6 }}
              />
              <span style={{ ...typography.monoSmall, color: 'var(--type-60)' }}>
                {accentColor.toLowerCase()}
              </span>
            </label>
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
              maxWidth: tplName === 'Receipt' ? 460 : 680,
              minHeight: 740,
              backgroundColor: paperBg,
              color: paperFg,
              fontFamily:
                tplName === 'Technical'
                  ? 'var(--font-mono)'
                  : tplName === 'Editorial'
                    ? 'Georgia, serif'
                    : 'inherit',
              borderRadius: radius.xs,
              boxShadow: shadow.elevated,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: tplName === 'Sidebar' ? 'row' : 'column',
              position: 'relative',
            }}
          >
            {/* Geometric corner shapes */}
            {tplName === 'Geometric' && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: 84,
                    height: 84,
                    background: `linear-gradient(225deg, ${accentColor}30 50%, transparent 50%)`,
                    pointerEvents: 'none',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: 72,
                    height: 72,
                    background: `linear-gradient(45deg, ${accentColor}26 50%, transparent 50%)`,
                    pointerEvents: 'none',
                  }}
                />
              </>
            )}

            {/* Sidebar template left rail */}
            {tplName === 'Sidebar' && (
              <div
                style={{
                  width: 196,
                  backgroundColor: accentColor,
                  color: '#FFFFFF',
                  padding: '36px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 28,
                  flexShrink: 0,
                }}
              >
                <div style={{ ...typography.h3, color: '#FFFFFF' }}>
                  {branding.workspaceName || 'Personal'}
                </div>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', opacity: 0.75, marginBottom: 6 }}>
                    FROM
                  </div>
                  {fromEmail && <div style={{ fontSize: 12, opacity: 0.92 }}>{fromEmail}</div>}
                  {fromPhone && <div style={{ fontSize: 12, opacity: 0.92 }}>{fromPhone}</div>}
                  {fromAddress && <div style={{ fontSize: 12, opacity: 0.92, whiteSpace: 'pre-line' }}>{fromAddress}</div>}
                </div>
                <div>
                  <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', opacity: 0.75, marginBottom: 6 }}>
                    BILLED TO
                  </div>
                  {(billToName || billToCompany) && (
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{billToCompany || billToName}</div>
                  )}
                  {billToEmail && <div style={{ fontSize: 12, opacity: 0.92 }}>{billToEmail}</div>}
                  {billToAddress && <div style={{ fontSize: 12, opacity: 0.92, whiteSpace: 'pre-line' }}>{billToAddress}</div>}
                </div>
              </div>
            )}

            <div
              style={{
                flex: 1,
                padding: '44px 44px 32px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                {/* Statement / Creative / Fintech Hero */}
                {tplName === 'Statement' && (
                  <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: '-0.03em', color: accentColor, marginBottom: 16 }}>
                    Invoice.
                  </div>
                )}
                {tplName === 'Creative' && (
                  <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 24 }}>
                    Let&apos;s make something <span style={{ color: accentColor }}>great.</span>
                  </div>
                )}

                {/* Paper Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: isCenteredTpl ? 'center' : 'space-between',
                    flexDirection: isCenteredTpl ? 'column' : 'row',
                    alignItems: isCenteredTpl ? 'center' : 'flex-start',
                    textAlign: isCenteredTpl ? 'center' : 'left',
                    gap: 16,
                    marginBottom: 36,
                    padding: isBannerTpl ? 22 : 0,
                    borderRadius: isBannerTpl ? radius.xs : 0,
                    background: paperHeaderBg,
                    color:
                      tplName === 'Gradient' || tplName === 'Bold' || tplName === 'Two-tone'
                        ? '#FFFFFF'
                        : paperFg,
                  }}
                >
                  <div
                    style={{
                      ...typography.h3,
                      fontSize: tplName === 'Studio' ? 26 : 20,
                      color:
                        tplName === 'Gradient' || tplName === 'Bold' || tplName === 'Two-tone'
                          ? '#FFFFFF'
                          : paperFg,
                    }}
                  >
                    {branding.workspaceName || 'Personal'}
                  </div>
                  <div style={{ textAlign: isCenteredTpl ? 'center' : 'right' }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        letterSpacing: '0.18em',
                        opacity: 0.7,
                        marginBottom: 6,
                      }}
                    >
                      INVOICE
                    </div>
                    <div style={{ ...typography.labelSmall, fontFamily: 'var(--font-mono)', marginBottom: 4 }}>
                      {number}
                    </div>
                    <div style={{ fontSize: 11, opacity: 0.75 }}>{formatDisplayDate(issuedDate)}</div>
                    <div style={{ fontSize: 11, opacity: 0.75, marginTop: 2 }}>
                      Due {formatDisplayDate(dueDate)}
                    </div>
                  </div>
                </div>

                {/* Fintech centered big total */}
                {tplName === 'Fintech' && (
                  <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: paperMuted, marginBottom: 4 }}>
                      AMOUNT DUE
                    </div>
                    <div style={{ fontSize: 36, fontWeight: 700, fontFamily: 'var(--font-mono)', color: accentColor }}>
                      {symbol}{total.toLocaleString()}
                    </div>
                  </div>
                )}

                {/* FROM / BILLED TO (hidden when Sidebar already displays them) */}
                {tplName !== 'Sidebar' && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 24,
                      marginBottom: 36,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: paperMuted, marginBottom: 8 }}>
                        FROM
                      </div>
                      <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>
                        {branding.workspaceName || 'Personal'}
                      </div>
                      {fromEmail && <div style={{ fontSize: 12, color: paperMuted, marginTop: 4 }}>{fromEmail}</div>}
                      {fromPhone && <div style={{ fontSize: 12, color: paperMuted, marginTop: 2 }}>{fromPhone}</div>}
                      {fromAddress && (
                        <div style={{ fontSize: 12, color: paperMuted, marginTop: 2, whiteSpace: 'pre-line' }}>
                          {fromAddress}
                        </div>
                      )}
                    </div>

                    <div>
                      <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: paperMuted, marginBottom: 8 }}>
                        BILLED TO
                      </div>
                      {(billToName || billToCompany) && (
                        <div style={{ ...typography.bodyMedium, fontWeight: 600 }}>
                          {billToCompany || billToName}
                        </div>
                      )}
                      {billToCompany && billToName && (
                        <div style={{ fontSize: 12, color: paperMuted, marginTop: 2 }}>{billToName}</div>
                      )}
                      {billToEmail && <div style={{ fontSize: 12, color: paperMuted, marginTop: 2 }}>{billToEmail}</div>}
                      {billToAddress && (
                        <div style={{ fontSize: 12, color: paperMuted, marginTop: 2, whiteSpace: 'pre-line' }}>
                          {billToAddress}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Line Items Table */}
                <div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 64px 88px 92px',
                      gap: 8,
                      padding: tplName === 'Banded' ? '8px 10px' : '0 0 8px',
                      borderRadius: tplName === 'Banded' ? 6 : 0,
                      backgroundColor: tplName === 'Banded' ? accentColor : 'transparent',
                      borderBottom: tplName === 'Banded' ? 'none' : `1px solid ${paperRule}`,
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: '0.06em',
                      color: tplName === 'Banded' ? '#FFFFFF' : paperMuted,
                    }}
                  >
                    <span>DESCRIPTION</span>
                    <span style={{ textAlign: 'right' }}>QTY</span>
                    <span style={{ textAlign: 'right' }}>RATE</span>
                    <span style={{ textAlign: 'right' }}>AMOUNT</span>
                  </div>

                {items.map((item) => {
                  const amount = item.qty * item.rate;
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 64px 88px 92px',
                        gap: 8,
                        alignItems: 'start',
                        padding: '10px 0',
                        borderBottom: '1px solid var(--hairline)',
                      }}
                    >
                      <div>
                        <div style={{ ...typography.bodySmall, fontWeight: 600 }}>
                          {item.description || 'Untitled item'}
                        </div>
                        {item.details && (
                          <div style={{ ...typography.captionSmall, marginTop: 2 }}>{item.details}</div>
                        )}
                      </div>
                      <div style={{ textAlign: 'right', ...typography.monoSmall }}>{item.qty}</div>
                      <div style={{ textAlign: 'right', ...typography.monoSmall }}>
                        {symbol}{item.rate.toLocaleString()}
                      </div>
                      <div style={{ textAlign: 'right', ...typography.monoSmall, fontWeight: 600 }}>
                        {symbol}{amount.toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Totals */}
              <div
                style={{
                  marginTop: 20,
                  marginLeft: 'auto',
                  maxWidth: 270,
                  borderTop: '2px solid var(--type)',
                  paddingTop: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {(discountNum > 0 || taxNum > 0 || paidTotal > 0) && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', ...typography.bodySmall, color: 'var(--type-60)' }}>
                    <span>Subtotal</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>
                      {symbol}{subtotal.toLocaleString()}
                    </span>
                  </div>
                )}
                {discountNum > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', ...typography.bodySmall, color: 'var(--type-60)' }}>
                    <span>Discount ({discountNum}%)</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>
                      -{symbol}{discountAmount.toLocaleString()}
                    </span>
                  </div>
                )}
                {taxNum > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', ...typography.bodySmall, color: 'var(--type-60)' }}>
                    <span>Tax ({taxNum}%)</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>
                      {symbol}{taxAmount.toLocaleString()}
                    </span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ ...typography.h4 }}>Total</span>
                  <span style={{ ...typography.h2, fontFamily: 'var(--font-mono)' }}>
                    {symbol}{total.toLocaleString()}
                  </span>
                </div>
                {paidTotal > 0 && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', ...typography.bodySmall, color: 'var(--fun-green)' }}>
                      <span>Payments received</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>
                        -{symbol}{paidTotal.toLocaleString()}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', ...typography.labelSmall, paddingTop: 4 }}>
                      <span>Balance due</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>
                        {symbol}{balanceDue.toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
                {partPaymentEnabled && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: 4,
                      padding: '6px 8px',
                      borderRadius: 6,
                      backgroundColor: 'var(--surface-tint)',
                      ...typography.labelSmall,
                    }}
                  >
                    <span>Deposit due ({depositPct}%)</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>
                      {symbol}{depositDue.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* How to pay / Notes / Terms on Paper */}
              {(bankTransferEnabled || paypalEnabled || notes || terms) && (
                <div
                  style={{
                    marginTop: 32,
                    paddingTop: 16,
                    borderTop: '1px solid var(--hairline)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {bankTransferEnabled && (
                    <div style={{ ...typography.caption }}>
                      <strong>Bank transfer:</strong> {bankDetails}
                    </div>
                  )}
                  {paypalEnabled && (
                    <div style={{ ...typography.caption }}>
                      <strong>PayPal:</strong> {paypalEmail}
                    </div>
                  )}
                  {notes && (
                    <div style={{ ...typography.caption, whiteSpace: 'pre-line' }}>
                      <strong>Notes:</strong> {notes}
                    </div>
                  )}
                  {terms && (
                    <div style={{ ...typography.caption, whiteSpace: 'pre-line' }}>
                      <strong>Terms:</strong> {terms}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Paper Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                paddingTop: 32,
                fontSize: 11,
                color: paperMuted,
              }}
            >
              <span>
                Made with <strong style={{ color: paperFg }}>MonoDesk</strong>
              </span>
            </div>
            </div>
          </div>
        </section>
      </div>

      {/* Add from library Modal */}
      <Modal open={libraryModalOpen} onClose={() => setLibraryModalOpen(false)} title="Item Library" maxWidth={480}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {itemLibrary.map((lib) => (
            <button
              key={lib.id}
              type="button"
              onClick={() => {
                setItems((prev) => [
                  ...prev,
                  {
                    id: `ii_${Date.now()}`,
                    description: lib.name,
                    details: lib.description,
                    qty: 1,
                    rate: lib.rate,
                  },
                ]);
                setLibraryModalOpen(false);
                addToast(`Added "${lib.name}"`, 'success');
              }}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                borderRadius: radius.xs,
                border: 'none',
                backgroundColor: 'var(--surface-tint)',
                color: 'var(--type)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div>
                <div style={{ ...typography.bodyMedium }}>{lib.name}</div>
                <div style={{ ...typography.captionSmall }}>{lib.description}</div>
              </div>
              <span style={{ ...typography.monoSmall }}>
                {symbol}{lib.rate.toLocaleString()}
              </span>
            </button>
          ))}
        </div>
      </Modal>

      {/* Add from proposal Modal */}
      <Modal open={proposalModalOpen} onClose={() => setProposalModalOpen(false)} title="Import from Proposal" maxWidth={480}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {proposals.map((prop) => {
            const propTotal = prop.services.reduce((s, sv) => s + sv.price, 0);
            return (
              <button
                key={prop.id}
                type="button"
                onClick={() => {
                  const imported: InvoiceLineItem[] = prop.services.map((sv, idx) => ({
                    id: `ii_${Date.now()}_${idx}`,
                    description: sv.name,
                    details: sv.description,
                    qty: 1,
                    rate: sv.price,
                  }));
                  setItems((prev) => [...prev, ...imported]);
                  setProposalModalOpen(false);
                  addToast(`Imported ${imported.length} items from ${prop.number}`, 'success');
                }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: radius.xs,
                  border: 'none',
                  backgroundColor: 'var(--surface-tint)',
                  color: 'var(--type)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div>
                  <div style={{ ...typography.bodyMedium }}>{prop.title}</div>
                  <div style={{ ...typography.captionSmall }}>
                    {prop.number} · {prop.services.length} services
                  </div>
                </div>
                <span style={{ ...typography.monoSmall }}>
                  {symbol}{propTotal.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </Modal>

      {/* Browse all 20 templates Modal */}
      <Modal
        open={templatesModalOpen}
        onClose={() => setTemplatesModalOpen(false)}
        title="Invoice Templates (20)"
        maxWidth={720}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(115px, 1fr))', gap: 14 }}>
          {INVOICE_TEMPLATES.map((tpl) => (
            <TemplateThumbnail
              key={tpl.id}
              template={tpl}
              accentColor={accentColor}
              selected={templateId === tpl.id}
              onClick={() => {
                setTemplateId(tpl.id);
                setTemplatesModalOpen(false);
              }}
              width={112}
              height={146}
            />
          ))}
        </div>
      </Modal>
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

const underlineLinkBtnStyle: React.CSSProperties = {
  border: 'none',
  background: 'none',
  padding: 0,
  textAlign: 'left',
  fontSize: 11,
  fontWeight: 600,
  color: 'var(--type-60)',
  textDecoration: 'underline',
  cursor: 'pointer',
};
