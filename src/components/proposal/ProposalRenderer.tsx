import React from 'react';
import { getLookTheme } from '../../data/proposalLooks';
import { Icon } from '../icons/Icon';
import type { Client, Proposal, ProposalBlock, ProposalPage, WorkspaceBranding } from '../../types/monodesk';

interface ProposalRendererProps {
  proposal: Proposal;
  client?: Client;
  branding: WorkspaceBranding;
  editable?: boolean;
  selectedBlockId?: string | null;
  onSelectBlock?: (pageId: string, blockId: string) => void;
  onDeleteBlock?: (pageId: string, blockId: string) => void;
  onAcceptClick?: () => void;
}

export const ProposalRenderer: React.FC<ProposalRendererProps> = ({
  proposal,
  client,
  branding,
  editable = false,
  selectedBlockId,
  onSelectBlock,
  onDeleteBlock,
  onAcceptClick,
}) => {
  const look = getLookTheme(proposal.look);
  const design = proposal.design ?? {
    showAs: 'Document',
    colourSource: 'look',
    accentColor: look.accentColor,
    pageColor: look.pageColor,
    textColor: look.textColor,
    headingFont: look.headingFont,
    bodyFont: look.bodyFont,
    textSize: 'Regular',
    spacing: look.spacing,
    corners: look.corners,
  };

  const pages = (proposal.pages ?? []).filter((p) => editable || !p.hiddenFromClient);
  const totalServices = proposal.services.reduce((s, item) => s + item.price, 0);
  const taxAmt = proposal.taxRate ? (totalServices * proposal.taxRate) / 100 : 0;
  const grandTotal = totalServices + taxAmt;

  const cornerRadius =
    design.corners === 'Square' ? 0 : design.corners === 'Round' ? 18 : 10;
  const padY =
    design.spacing === 'Compact' ? 28 : design.spacing === 'Airy' ? 52 : 40;
  const padX =
    design.spacing === 'Compact' ? 32 : design.spacing === 'Airy' ? 52 : 42;
  const baseFontSize =
    design.textSize === 'Small'
      ? 12.5
      : design.textSize === 'Large'
        ? 15
        : design.textSize === 'Extra large'
          ? 16.5
          : 13.5;

  const renderBlock = (page: ProposalPage, block: ProposalBlock, isCover: boolean) => {
    const isSelected = editable && selectedBlockId === block.id;
    const fg = isCover ? look.coverFg : design.textColor;
    const mutedFg = isCover ? 'rgba(255,255,255,0.72)' : 'rgba(107,114,128,0.9)';
    const coverMuted = look.id === 'Simple' || look.id === 'Editorial' || look.id === 'Minimal' || look.id === 'Classic' || look.id === 'Ledger'
      ? '#6B7280'
      : mutedFg;

    const wrapBlock = (children: React.ReactNode) => (
      <div
        key={block.id}
        onClick={(e) => {
          if (!editable) return;
          e.stopPropagation();
          onSelectBlock?.(page.id, block.id);
        }}
        style={{
          position: 'relative',
          outline: isSelected ? '2px solid #2563EB' : '1px solid transparent',
          outlineOffset: 6,
          borderRadius: 6,
          cursor: editable ? 'pointer' : 'default',
          transition: 'outline-color 120ms ease',
        }}
      >
        {isSelected && (
          <>
            <span
              style={{
                position: 'absolute',
                top: -22,
                left: -6,
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                fontSize: 10,
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: 4,
                textTransform: 'capitalize',
                zIndex: 10,
              }}
            >
              {block.type.replace('_', ' ')}
            </span>
            {onDeleteBlock && (
              <button
                type="button"
                title="Remove from page"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteBlock(page.id, block.id);
                }}
                style={{
                  position: 'absolute',
                  top: -22,
                  right: -6,
                  width: 22,
                  height: 22,
                  borderRadius: 4,
                  border: 'none',
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  zIndex: 10,
                }}
              >
                <Icon name="Trash2" size={12} color="#FFFFFF" />
              </button>
            )}
          </>
        )}
        {children}
      </div>
    );

    if (block.type === 'title') {
      const headingSize =
        isCover
          ? 34
          : block.size === 'Extra large'
            ? 30
            : block.size === 'Large'
              ? 26
              : block.size === 'Small'
                ? 18
                : 22;
      const textAlign =
        block.align === 'Center' ? 'center' : block.align === 'Right' ? 'right' : 'left';

      return wrapBlock(
        <div style={{ textAlign }}>
          {block.label && (
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: design.accentColor,
                marginBottom: 8,
              }}
            >
              {block.label}
            </div>
          )}
          {isCover && (
            <div
              style={{
                width: 36,
                height: 3,
                backgroundColor: design.accentColor,
                marginBottom: 16,
                marginLeft: textAlign === 'center' ? 'auto' : 0,
                marginRight: textAlign === 'center' ? 'auto' : 0,
              }}
            />
          )}
          <h2
            style={{
              margin: 0,
              fontSize: headingSize,
              lineHeight: 1.15,
              fontWeight: 700,
              fontFamily: design.headingFont,
              color: fg,
              textTransform: look.id === 'Bold' && isCover ? 'uppercase' : 'none',
            }}
          >
            {block.heading || proposal.title}
          </h2>
          {block.subtitle && (
            <p style={{ margin: '10px 0 0', fontSize: baseFontSize + 1, color: coverMuted }}>
              {block.subtitle}
            </p>
          )}
          {isCover && (block.showClientName || block.showDates) && (
            <div
              style={{
                marginTop: 28,
                paddingTop: 16,
                borderTop: `1px solid ${isCover ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)'}`,
                display: 'flex',
                justifyContent: textAlign === 'center' ? 'center' : 'space-between',
                flexWrap: 'wrap',
                gap: 16,
                fontSize: 12,
                color: coverMuted,
              }}
            >
              {block.showClientName && (
                <div>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', opacity: 0.7 }}>
                    Prepared for
                  </div>
                  <div style={{ fontWeight: 600, color: fg, marginTop: 2 }}>
                    {client?.name ?? 'Client'}
                  </div>
                </div>
              )}
              {block.showDates && (
                <div>
                  <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', opacity: 0.7 }}>
                    Reference &amp; Valid until
                  </div>
                  <div style={{ fontWeight: 600, color: fg, marginTop: 2 }}>
                    {proposal.number} · {proposal.validUntil ?? '2027-01-25'}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    if (block.type === 'text') {
      const size = block.size === 'Small' ? 12 : block.size === 'Large' ? 15.5 : baseFontSize;
      return wrapBlock(
        <div
          style={{
            fontSize: size,
            lineHeight: 1.65,
            color: fg,
            whiteSpace: 'pre-wrap',
            fontFamily: design.bodyFont,
          }}
        >
          {block.text}
        </div>
      );
    }

    if (block.type === 'key_dates') {
      return wrapBlock(
        <div
          style={{
            padding: 16,
            borderRadius: cornerRadius,
            border: '1px solid rgba(156,163,175,0.28)',
            backgroundColor: look.id === 'Noir' ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.55)',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: design.accentColor, marginBottom: 10 }}>
            {block.label || 'Key dates'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(block.items ?? []).map((it) => (
              <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ fontWeight: 600 }}>{it.title}</span>
                <span style={{ opacity: 0.75 }}>{it.subtitle}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (block.type === 'callout') {
      return wrapBlock(
        <div
          style={{
            padding: 16,
            borderRadius: cornerRadius,
            borderLeft: `3px solid ${design.accentColor}`,
            backgroundColor: look.id === 'Noir' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
          }}
        >
          {block.heading && <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>{block.heading}</div>}
          <div style={{ fontSize: 12.5, opacity: 0.82, lineHeight: 1.5 }}>{block.text}</div>
        </div>
      );
    }

    if (block.type === 'pricing') {
      return wrapBlock(
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 22, fontWeight: 700, fontFamily: design.headingFont }}>
            {block.heading || 'Pricing'}
          </div>
          {block.text && <div style={{ fontSize: 13, opacity: 0.78 }}>{block.text}</div>}
          <div
            style={{
              borderRadius: cornerRadius,
              border: '1px solid rgba(156,163,175,0.28)',
              overflow: 'hidden',
              backgroundColor: look.id === 'Noir' ? 'rgba(255,255,255,0.03)' : '#FFFFFF',
              color: look.id === 'Noir' ? '#F5F5F4' : '#111827',
            }}
          >
            {proposal.services.map((srv, i) => (
              <div
                key={srv.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderBottom: i < proposal.services.length - 1 ? '1px solid rgba(156,163,175,0.2)' : 'none',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{srv.name}</div>
                  {srv.description && <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{srv.description}</div>}
                </div>
                {proposal.pricesVisible !== false && (
                  <div style={{ fontSize: 14, fontWeight: 600, fontFamily: 'Geist Mono, monospace' }}>
                    ${srv.price.toLocaleString()}
                  </div>
                )}
              </div>
            ))}
            {proposal.pricesVisible !== false && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 16px',
                  borderTop: '1px solid rgba(156,163,175,0.28)',
                  backgroundColor: look.id === 'Noir' ? 'rgba(255,255,255,0.05)' : '#F9FAFB',
                }}
              >
                <span style={{ fontSize: 13.5, fontWeight: 700 }}>
                  Total ({proposal.currency}{proposal.taxRate ? ` incl. ${proposal.taxRate}% tax` : ''})
                </span>
                <span style={{ fontSize: 18, fontWeight: 700, color: design.accentColor }}>
                  ${grandTotal.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (block.type === 'scope') {
      return wrapBlock(
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {block.showIncluded !== false && (
            <div style={{ padding: 14, borderRadius: cornerRadius, border: '1px solid rgba(156,163,175,0.25)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: design.accentColor, marginBottom: 8 }}>
                Included
              </div>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, lineHeight: 1.65 }}>
                {(proposal.scopeIncluded ?? []).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {block.showNotIncluded !== false && (
            <div style={{ padding: 14, borderRadius: cornerRadius, border: '1px solid rgba(156,163,175,0.25)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', opacity: 0.65, marginBottom: 8 }}>
                Not included
              </div>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12.5, lineHeight: 1.65, opacity: 0.8 }}>
                {(proposal.scopeNotIncluded ?? []).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }

    if (block.type === 'payment_schedule') {
      return wrapBlock(
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>{block.heading || 'Payment schedule'}</div>
          {(block.items ?? []).map((pm) => (
            <div
              key={pm.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '9px 12px',
                borderRadius: cornerRadius,
                backgroundColor: look.id === 'Noir' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
                fontSize: 12.5,
              }}
            >
              <span>
                <strong>{pm.percent ?? 50}%</strong> — {pm.title}
              </span>
              <span style={{ opacity: 0.72 }}>{pm.due}</span>
            </div>
          ))}
        </div>
      );
    }

    if (block.type === 'case_studies') {
      return wrapBlock(
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 20, fontWeight: 700, fontFamily: design.headingFont }}>
            {block.heading || 'Case studies'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {(block.items ?? []).map((cs) => (
              <div
                key={cs.id}
                style={{
                  padding: 14,
                  borderRadius: cornerRadius,
                  border: '1px solid rgba(156,163,175,0.28)',
                  backgroundColor: look.id === 'Noir' ? 'rgba(255,255,255,0.04)' : '#FFFFFF',
                  color: look.id === 'Noir' ? '#F5F5F4' : '#111827',
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700 }}>{cs.title}</div>
                {cs.subtitle && <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4 }}>{cs.subtitle}</div>}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (block.type === 'contact_details') {
      return wrapBlock(
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            {block.showLogo !== false && (
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                {branding.logoText || branding.workspaceName}
              </div>
            )}
            <div style={{ fontSize: 12.5, opacity: 0.8 }}>{block.text}</div>
          </div>
          <div style={{ fontSize: 12, opacity: 0.75 }}>
            {proposal.contactEmail || branding.workspaceName}
          </div>
        </div>
      );
    }

    if (block.type === 'accept_sign') {
      return wrapBlock(
        <div
          style={{
            padding: 20,
            borderRadius: cornerRadius,
            border: `1px solid ${design.accentColor}`,
            backgroundColor: look.id === 'Noir' ? 'rgba(209,255,110,0.07)' : 'rgba(0,0,0,0.02)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, fontFamily: design.headingFont }}>
              {block.heading || 'Ready when you are'}
            </div>
            <div style={{ fontSize: 12, opacity: 0.75, marginTop: 4 }}>
              {proposal.signedBy
                ? `Accepted & signed by ${proposal.signedBy} on ${proposal.signedAt}`
                : block.text || 'Sign electronically to accept this proposal.'}
            </div>
          </div>
          {!proposal.signedBy && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAcceptClick?.();
              }}
              style={{
                padding: '10px 18px',
                borderRadius: cornerRadius,
                border: 'none',
                backgroundColor: design.accentColor,
                color: look.id === 'Noir' ? '#111827' : '#FFFFFF',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Accept proposal
            </button>
          )}
        </div>
      );
    }

    return wrapBlock(
      <div style={{ fontSize: 13, opacity: 0.8 }}>{block.text || block.heading || 'Media block'}</div>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: design.showAs === 'Document' ? 24 : 0,
        alignItems: 'center',
        width: '100%',
      }}
    >
      {pages.map((page, idx) => {
        const isCover = page.type === 'cover';
        const pageBg = isCover ? look.coverBg : design.pageColor;
        const pageFg = isCover ? look.coverFg : design.textColor;

        return (
          <section
            key={page.id}
            style={{
              width: '100%',
              maxWidth: 740,
              minHeight: design.showAs === 'Document' ? (isCover ? 480 : 380) : 260,
              backgroundColor: pageBg,
              color: pageFg,
              borderRadius: design.showAs === 'Document' ? cornerRadius : 0,
              border: design.showAs === 'Document' ? '1px solid rgba(0,0,0,0.08)' : 'none',
              borderBottom: design.showAs === 'Web page' ? '1px solid rgba(156,163,175,0.2)' : undefined,
              boxShadow: design.showAs === 'Document' ? '0 10px 30px rgba(15, 23, 42, 0.08)' : 'none',
              padding: `${padY}px ${padX}px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: isCover ? 'space-between' : 'flex-start',
              gap: design.spacing === 'Compact' ? 16 : design.spacing === 'Airy' ? 28 : 22,
              fontFamily: design.bodyFont,
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10.5, opacity: 0.55 }}>
              <span>{branding.logoText || branding.workspaceName}</span>
              <span>
                {String(idx + 1).padStart(2, '0')} / {String(pages.length).padStart(2, '0')}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {page.blocks.map((blk) => renderBlock(page, blk, isCover))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
