import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { Icon, type IconName } from '../icons/Icon';
import { radius, shadow } from '../../theme/tokens';

interface SearchResult {
  id: string;
  category: string;
  icon: IconName;
  title: string;
  subtitle: string;
  route: string;
}

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const open = useAppStore((s) => s.commandPaletteOpen);
  const setOpen = useAppStore((s) => s.setCommandPaletteOpen);

  const clients = useAppStore((s) => s.clients);
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const leads = useAppStore((s) => s.leads);
  const proposals = useAppStore((s) => s.proposals);
  const invoices = useAppStore((s) => s.invoices);
  const agentMessages = useAppStore((s) => s.agentMessages);

  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
    }
  }, [open]);

  const allItems = useMemo<SearchResult[]>(() => {
    const list: SearchResult[] = [];
    clients.forEach((c) =>
      list.push({ id: `c_${c.id}`, category: 'Clients', icon: 'Contact', title: c.name, subtitle: c.website, route: `/clients` })
    );
    projects.forEach((p) =>
      list.push({ id: `p_${p.id}`, category: 'Projects', icon: 'FolderOpen', title: p.name, subtitle: p.status, route: `/projects/${p.id}` })
    );
    tasks.forEach((t) =>
      list.push({ id: `t_${t.id}`, category: 'Tasks', icon: 'ListChecks', title: t.title, subtitle: `${t.status} · ${t.dueDate}`, route: `/projects/${t.projectId}` })
    );
    leads.forEach((l) =>
      list.push({ id: `l_${l.id}`, category: 'Leads', icon: 'Target', title: l.name, subtitle: `${l.stage} · $${l.value.toLocaleString()}`, route: '/leads' })
    );
    proposals.forEach((pr) =>
      list.push({ id: `pr_${pr.id}`, category: 'Proposals', icon: 'FileSignature', title: pr.title, subtitle: `${pr.number} · ${pr.status}`, route: '/proposals' })
    );
    invoices.forEach((inv) =>
      list.push({ id: `inv_${inv.id}`, category: 'Invoices', icon: 'Receipt', title: inv.number, subtitle: `${inv.status} · Due ${inv.dueDate}`, route: '/invoices' })
    );
    agentMessages.forEach((m) =>
      list.push({ id: `am_${m.id}`, category: 'Chat History', icon: 'Bot', title: m.content.slice(0, 64), subtitle: m.role === 'assistant' ? 'Co-worker' : 'You', route: '/agent' })
    );
    return list;
  }, [clients, projects, tasks, leads, proposals, invoices, agentMessages]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchResult[]>();
    filtered.forEach((item) => {
      const arr = map.get(item.category) ?? [];
      arr.push(item);
      map.set(item.category, arr);
    });
    return Array.from(map.entries());
  }, [filtered]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      navigate(filtered[activeIdx].route);
      setOpen(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 150,
        backgroundColor: 'rgba(15, 18, 22, 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh',
        paddingLeft: 16,
        paddingRight: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        style={{
          width: '100%',
          maxWidth: 580,
          backgroundColor: 'var(--surface-white)',
          borderRadius: radius.xl,
          boxShadow: shadow.modal,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 16px',
            borderBottom: '1px solid var(--hairline)',
          }}
        >
          <Icon name="Search" size={18} color="var(--type-40)" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Search clients, projects, tasks, leads, proposals, invoices…"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              backgroundColor: 'transparent',
              color: 'var(--type)',
              fontSize: 14,
              fontWeight: 500,
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              color: 'var(--type-40)',
              padding: '2px 6px',
              borderRadius: 6,
              backgroundColor: 'var(--surface-tint)',
            }}
          >
            ESC
          </span>
        </div>

        <div style={{ maxHeight: 380, overflowY: 'auto', padding: 8 }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--type-60)', fontSize: 13 }}>
              No matching results for “{query}”.
            </div>
          ) : (
            grouped.map(([category, items]) => (
              <div key={category} style={{ marginBottom: 8 }}>
                <div
                  style={{
                    padding: '6px 10px 4px',
                    fontSize: 11,
                    fontWeight: 600,
                    color: 'var(--type-40)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                  }}
                >
                  {category}
                </div>
                {items.map((item) => {
                  const globalIdx = filtered.indexOf(item);
                  const isActive = globalIdx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(globalIdx)}
                      onClick={() => {
                        navigate(item.route);
                        setOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        width: '100%',
                        padding: '9px 10px',
                        border: 'none',
                        borderRadius: radius.xs,
                        backgroundColor: isActive ? 'var(--surface-tint)' : 'transparent',
                        color: 'var(--type)',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <Icon
                          name={item.icon}
                          size={16}
                          color={isActive ? 'var(--blue-ribbon)' : 'var(--type-60)'}
                        />
                        <span
                          style={{
                            fontSize: 13.5,
                            fontWeight: 500,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.title}
                        </span>
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--type-40)', flexShrink: 0 }}>
                        {item.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
