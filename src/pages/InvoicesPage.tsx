import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Icon } from '../components/icons/Icon';
import { radius, shadow } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { Invoice, InvoiceStatus } from '../types/monodesk';

function formatCardDate(raw?: string): string {
  if (!raw) return '9 Dec 2026';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const InvoicesPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isRecurring = location.pathname.endsWith('/recurring');

  const invoices = useAppStore((s) => s.invoices);
  const clients = useAppStore((s) => s.clients);
  const addInvoice = useAppStore((s) => s.addInvoice);
  const updateInvoiceStatus = useAppStore((s) => s.updateInvoiceStatus);
  const archiveInvoice = useAppStore((s) => s.archiveInvoice);
  const addToast = useAppStore((s) => s.addToast);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [cardMenuId, setCardMenuId] = useState<string | null>(null);

  const visible = useMemo(() => {
    return invoices.filter((inv) => {
      if (inv.archived) return false;
      if (isRecurring && !inv.recurring) return false;
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const clientName = clients.find((c) => c.id === inv.clientId)?.name.toLowerCase() ?? '';
        const title = (inv.title ?? 'Untitled Invoice').toLowerCase();
        const num = inv.number.toLowerCase();
        if (!title.includes(q) && !num.includes(q) && !clientName.includes(q)) return false;
      }
      return true;
    });
  }, [invoices, clients, isRecurring, statusFilter, searchQuery]);

  const calcTotal = (inv: Invoice) => {
    const sub = inv.items.reduce((s, i) => s + i.qty * i.rate, 0);
    return sub + (sub * inv.taxRate) / 100;
  };

  const handleDuplicate = (inv: Invoice) => {
    addInvoice({
      clientId: inv.clientId,
      projectId: inv.projectId,
      title: inv.title ? `${inv.title} (Copy)` : 'Untitled Invoice',
      number: `INV-2026-0${invoices.length + 95}`,
      templateId: inv.templateId,
      status: 'Draft',
      currency: inv.currency,
      taxRate: inv.taxRate,
      items: inv.items.map((item, idx) => ({ ...item, id: `ii_${Date.now()}_${idx}` })),
      paymentMethod: inv.paymentMethod,
      issuedDate: inv.issuedDate,
      dueDate: inv.dueDate,
      recurring: inv.recurring,
    });
    setCardMenuId(null);
  };

  return (
    <div
      onClick={() => {
        setHeaderMenuOpen(false);
        setCardMenuId(null);
      }}
      style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ ...typography.h1, margin: 0 }}>
            {isRecurring ? 'Recurring Invoices' : 'Invoices'}
          </h1>
          <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
            Invoices you&apos;ve sent and what&apos;s still owed.
          </p>
        </div>

        {/* Right Controls: Grid/List pill + Repeat + Filter + More */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }}>
          {/* Grid / List segmented pill */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              border: '1px solid #ECECEF',
              borderRadius: 10,
              padding: 3,
              gap: 2,
              boxShadow: shadow.subtle,
            }}
          >
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode('grid')}
              style={{
                width: 28,
                height: 26,
                borderRadius: 7,
                border: 'none',
                backgroundColor: viewMode === 'grid' ? '#F3F4F6' : 'transparent',
                color: viewMode === 'grid' ? '#111827' : '#9CA3AF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Icon name="LayoutGrid" size={14} color={viewMode === 'grid' ? '#111827' : '#9CA3AF'} />
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode('list')}
              style={{
                width: 28,
                height: 26,
                borderRadius: 7,
                border: 'none',
                backgroundColor: viewMode === 'list' ? '#F3F4F6' : 'transparent',
                color: viewMode === 'list' ? '#111827' : '#9CA3AF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 4.5H13M3 8H13M3 11.5H13"
                  stroke={viewMode === 'list' ? '#111827' : '#9CA3AF'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          {/* Recurring toggle */}
          <button
            type="button"
            title={isRecurring ? 'Show all invoices' : 'Show recurring invoices'}
            aria-label="Toggle recurring invoices"
            onClick={() => navigate(isRecurring ? '/invoices' : '/invoices/recurring')}
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              border: isRecurring ? '1px solid #D1D5DB' : '1px solid transparent',
              backgroundColor: isRecurring ? '#FFFFFF' : 'transparent',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Icon name="RefreshCw" size={14} color={isRecurring ? '#111827' : '#4B5563'} />
          </button>

          {/* Filter toggle */}
          <button
            type="button"
            title="Filter invoices"
            aria-label="Filter invoices"
            onClick={() => setShowFilters((v) => !v)}
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              border: showFilters ? '1px solid #D1D5DB' : '1px solid transparent',
              backgroundColor: showFilters ? '#FFFFFF' : 'transparent',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Icon name="Filter" size={14} color={showFilters ? '#111827' : '#4B5563'} />
          </button>

          {/* More menu */}
          <button
            type="button"
            title="More options"
            aria-label="More options"
            onClick={(e) => {
              e.stopPropagation();
              setHeaderMenuOpen((v) => !v);
            }}
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              border: 'none',
              backgroundColor: headerMenuOpen ? '#FFFFFF' : 'transparent',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="3.5" r="1.2" fill="#4B5563" />
              <circle cx="8" cy="8" r="1.2" fill="#4B5563" />
              <circle cx="8" cy="12.5" r="1.2" fill="#4B5563" />
            </svg>
          </button>

          {headerMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 38,
                right: 0,
                zIndex: 30,
                minWidth: 168,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 10,
                boxShadow: shadow.elevated,
                padding: 4,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <button
                type="button"
                onClick={() => navigate('/invoices/new')}
                style={{
                  padding: '7px 10px',
                  borderRadius: 7,
                  border: 'none',
                  background: 'transparent',
                  textAlign: 'left',
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#111827',
                  cursor: 'pointer',
                }}
              >
                New invoice
              </button>
              <button
                type="button"
                onClick={() => {
                  setHeaderMenuOpen(false);
                  navigate('/settings');
                }}
                style={{
                  padding: '7px 10px',
                  borderRadius: 7,
                  border: 'none',
                  background: 'transparent',
                  textAlign: 'left',
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#111827',
                  cursor: 'pointer',
                }}
              >
                Invoice settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setHeaderMenuOpen(false);
                  addToast('Invoices exported to CSV', 'success');
                }}
                style={{
                  padding: '7px 10px',
                  borderRadius: 7,
                  border: 'none',
                  background: 'transparent',
                  textAlign: 'left',
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#111827',
                  cursor: 'pointer',
                }}
              >
                Export CSV
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Optional Filter Strip */}
      {showFilters && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            padding: '10px 14px',
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            border: '1px solid #ECECEF',
          }}
        >
          <div style={{ width: 220 }}>
            <Input
              leadingIcon="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search invoices..."
            />
          </div>
          {(['All', 'Draft', 'Sent', 'Paid'] as const).map((st) => (
            <Button
              key={st}
              size="sm"
              variant={statusFilter === st ? 'primary' : 'secondary'}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </Button>
          ))}
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {/* Add New Invoice Dashed Card */}
          <button
            type="button"
            onClick={() => navigate('/invoices/new')}
            style={{
              width: 172,
              height: 224,
              borderRadius: 14,
              border: '1.5px dashed #9CA3AF',
              backgroundColor: 'rgba(255, 255, 255, 0.25)',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: radius.pill,
                border: '1.5px solid #374151',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="Plus" size={14} color="#374151" />
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginTop: 2 }}>
              Add New Invoice
            </div>
            <div style={{ fontSize: 11, lineHeight: '15px', color: '#6B7280' }}>
              Itemise the work, pick a template, get paid.
            </div>
          </button>

          {/* Invoice Portrait Cards */}
          {visible.map((inv) => {
            const titleText = inv.title?.trim() || 'Untitled Invoice';
            const dateText = formatCardDate(inv.issuedDate || inv.dueDate);
            const isMenuOpen = cardMenuId === inv.id;

            return (
              <div
                key={inv.id}
                onClick={() => navigate(`/invoices/${inv.id}`)}
                style={{
                  position: 'relative',
                  width: 172,
                  height: 224,
                  borderRadius: 14,
                  border: '1px solid #ECECEF',
                  backgroundColor: '#FFFFFF',
                  boxShadow: shadow.subtle,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                {/* Top-right status pill */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Badge
                    tone={inv.status === 'Paid' ? 'green' : inv.status === 'Sent' ? 'blue' : 'neutral'}
                  >
                    {inv.status}
                  </Badge>
                </div>

                {/* Bottom title + date + 3-dot button */}
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 6 }}>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#111827',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {titleText}
                    </div>
                    <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>
                      {dateText}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Actions for ${titleText}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardMenuId(isMenuOpen ? null : inv.id);
                    }}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      border: 'none',
                      background: 'transparent',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="3.5" r="1.15" fill="#9CA3AF" />
                      <circle cx="8" cy="8" r="1.15" fill="#9CA3AF" />
                      <circle cx="8" cy="12.5" r="1.15" fill="#9CA3AF" />
                    </svg>
                  </button>
                </div>

                {/* Card action popover */}
                {isMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      right: 10,
                      bottom: 40,
                      zIndex: 30,
                      minWidth: 148,
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: 10,
                      boxShadow: shadow.elevated,
                      padding: 4,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/invoices/${inv.id}`)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 7,
                        border: 'none',
                        background: 'transparent',
                        textAlign: 'left',
                        fontSize: 12,
                        fontWeight: 500,
                        color: '#111827',
                        cursor: 'pointer',
                      }}
                    >
                      Edit invoice
                    </button>
                    {inv.status === 'Draft' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateInvoiceStatus(inv.id, 'Sent');
                          setCardMenuId(null);
                        }}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 7,
                          border: 'none',
                          background: 'transparent',
                          textAlign: 'left',
                          fontSize: 12,
                          fontWeight: 500,
                          color: '#111827',
                          cursor: 'pointer',
                        }}
                      >
                        Mark as Sent
                      </button>
                    )}
                    {inv.status !== 'Paid' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateInvoiceStatus(inv.id, 'Paid');
                          setCardMenuId(null);
                        }}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 7,
                          border: 'none',
                          background: 'transparent',
                          textAlign: 'left',
                          fontSize: 12,
                          fontWeight: 500,
                          color: '#111827',
                          cursor: 'pointer',
                        }}
                      >
                        Mark as Paid
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDuplicate(inv)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 7,
                        border: 'none',
                        background: 'transparent',
                        textAlign: 'left',
                        fontSize: 12,
                        fontWeight: 500,
                        color: '#111827',
                        cursor: 'pointer',
                      }}
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        archiveInvoice(inv.id, true);
                        setCardMenuId(null);
                      }}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 7,
                        border: 'none',
                        background: 'transparent',
                        textAlign: 'left',
                        fontSize: 12,
                        fontWeight: 500,
                        color: '#DC2626',
                        cursor: 'pointer',
                      }}
                    >
                      Archive
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 14,
            border: '1px solid #ECECEF',
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: 6 }}>
            <Button size="sm" leadingIcon="Plus" onClick={() => navigate('/invoices/new')}>
              Add New Invoice
            </Button>
          </div>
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
                  backgroundColor: '#F9FAFB',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ ...typography.bodyMedium, fontWeight: 600 }}>
                    {inv.title?.trim() || 'Untitled Invoice'}
                  </span>
                  <span style={{ ...typography.monoSmall, color: 'var(--type-60)' }}>{inv.number}</span>
                  {client && <span style={{ ...typography.bodySmall, color: 'var(--type-60)' }}>{client.name}</span>}
                  {inv.recurring && <Badge tone="purple">Recurring</Badge>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ ...typography.caption }}>{formatCardDate(inv.issuedDate || inv.dueDate)}</span>
                  <Badge tone={inv.status === 'Paid' ? 'green' : inv.status === 'Sent' ? 'blue' : 'neutral'}>
                    {inv.status}
                  </Badge>
                  <span style={{ ...typography.mono }}>${total.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
