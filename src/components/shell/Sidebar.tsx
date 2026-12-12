import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { Icon } from '../icons/Icon';
import { IconButton } from '../ui/IconButton';
import { Avatar } from '../ui/Avatar';
import { NavItem } from './NavItem';
import { NavSection } from './NavSection';
import { radius, size, motion } from '../../theme/tokens';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const compact = useAppStore((s) => s.sidebarCompact);
  const setCompact = useAppStore((s) => s.setSidebarCompact);
  const features = useAppStore((s) => s.features);
  const branding = useAppStore((s) => s.branding);
  const projects = useAppStore((s) => s.projects);
  const clients = useAppStore((s) => s.clients);
  const invoices = useAppStore((s) => s.invoices);
  const themeMode = useAppStore((s) => s.themeMode);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);
  const agentMessages = useAppStore((s) => s.agentMessages);

  const activeProjects = projects.filter((p) => !p.archived);
  const activeClients = clients.filter((c) => !c.archived);
  const openInvoices = invoices.filter((i) => !i.archived && i.status !== 'Paid');

  return (
    <aside
      className="desktop-only"
      aria-label="Primary sidebar navigation"
      style={{
        width: compact ? size.sidebarCompactWidth : size.sidebarWidth,
        flexShrink: 0,
        height: '100vh',
        backgroundColor: 'var(--surface-subtle)',
        display: 'flex',
        flexDirection: 'column',
        padding: compact ? '16px 8px' : '16px 12px',
        transition: `width ${motion.normal}`,
        overflow: 'hidden',
      }}
    >
      {/* Top workspace header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: compact ? 'center' : 'space-between',
          gap: 8,
          padding: compact ? '0 0 12px' : '0 4px 12px',
        }}
      >
        {!compact && (
          <button
            type="button"
            onClick={() => navigate('/today')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              border: 'none',
              background: 'none',
              padding: 0,
              cursor: 'pointer',
              color: 'var(--type)',
              minWidth: 0,
            }}
          >
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: 7,
                backgroundColor: branding.brandColor || 'var(--blue-ribbon)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              M
            </span>
            <span
              style={{
                fontSize: 15,
                fontWeight: 600,
                letterSpacing: '-0.02em',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {branding.logoText || 'MonoDesk'}
            </span>
          </button>
        )}
        <IconButton
          icon={compact ? 'PanelLeftOpen' : 'PanelLeftClose'}
          label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
          size={30}
          iconSize={16}
          onClick={() => setCompact(!compact)}
        />
      </div>

      {/* Quick Search Trigger */}
      {features.sidebarSearch && (!compact ? (
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 34,
            padding: '0 10px',
            marginBottom: 12,
            borderRadius: radius.xs,
            border: 'none',
            backgroundColor: 'var(--surface-tint)',
            color: 'var(--type-60)',
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="Search" size={14} color="var(--type-40)" />
            <span>Search…</span>
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              color: 'var(--type-40)',
            }}
          >
            ⌘K
          </span>
        </button>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <IconButton
            icon="Search"
            label="Search (Cmd+K)"
            size={36}
            onClick={() => setCommandPaletteOpen(true)}
          />
        </div>
      ))}

      {/* Scrollable Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', paddingRight: 2 }}>
        <NavSection compact={compact}>
          <NavItem to="/today" label="Today" icon="Sun" compact={compact} featureEnabled={features.today} />
          <NavItem to="/dashboard" label="Dashboard" icon="LayoutGrid" compact={compact} />
        </NavSection>

        <NavSection title="Win Work" compact={compact}>
          <NavItem
            to="/leads"
            label="Leads"
            icon="Target"
            compact={compact}
            featureEnabled={features.leads}
          />
          <NavItem
            to="/research"
            label="Research"
            icon="BookOpen"
            compact={compact}
            featureEnabled={features.research}
          />
          <NavItem
            to="/meetings"
            label="Meetings"
            icon="MessageSquareQuote"
            compact={compact}
            featureEnabled={features.meetings}
          />
          <NavItem
            to="/settings/discovery"
            label="Discover"
            icon="Compass"
            compact={compact}
            featureEnabled={features.discover}
          />
          <NavItem
            to="/proposals"
            label="Proposals"
            icon="FileSignature"
            compact={compact}
            featureEnabled={features.proposals}
          />
        </NavSection>

        <NavSection title="Deliver Work" compact={compact}>
          <NavItem
            to="/projects"
            label="Projects"
            icon="FolderOpen"
            badgeCount={features.sidebarCounts ? activeProjects.length : undefined}
            compact={compact}
          />
          {!compact && features.recentProjects && activeProjects.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1, paddingLeft: 14, marginBottom: 2 }}>
              {activeProjects.slice(0, 3).map((proj) => {
                const client = clients.find((c) => c.id === proj.clientId);
                return (
                  <NavLink
                    key={proj.id}
                    to={`/projects/${proj.id}`}
                    style={({ isActive }) => ({
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      height: 30,
                      padding: '0 10px',
                      borderRadius: radius.xs,
                      backgroundColor: isActive ? 'var(--active-nav-bg)' : 'transparent',
                      color: isActive ? 'var(--blue-ribbon)' : 'var(--type-60)',
                      fontSize: 12.5,
                      fontWeight: isActive ? 600 : 500,
                      textDecoration: 'none',
                    })}
                  >
                    <Avatar
                      name={client?.name ?? proj.name}
                      color={client?.avatarColor ?? proj.statusColor}
                      size={18}
                    />
                    <span
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {proj.name}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          )}
          <NavItem to="/planner" label="Planner" icon="Calendar" compact={compact} featureEnabled={features.planner} />
          <NavItem to="/time" label="Time Tracking" icon="Timer" compact={compact} featureEnabled={features.timeTracking} />
          <NavItem
            to="/invoices"
            label="Invoices"
            icon="Receipt"
            badgeCount={features.sidebarCounts ? openInvoices.length : undefined}
            compact={compact}
            featureEnabled={features.invoices}
          />
        </NavSection>

        <NavSection separator compact={compact}>
          <NavItem
            to="/agent"
            label="Co-worker"
            icon="Bot"
            badgeCount={features.sidebarCounts ? agentMessages.length : undefined}
            compact={compact}
            featureEnabled={features.coworker}
          />
        </NavSection>

        <NavSection title="Relationships" compact={compact}>
          <NavItem
            to="/clients"
            label="Clients"
            icon="Contact"
            badgeCount={features.sidebarCounts ? activeClients.length : undefined}
            compact={compact}
          />
          <NavItem to="/portal-home" label="Client Portals" icon="Globe" compact={compact} featureEnabled={features.clientPortals} />
          <NavItem to="/client-updates" label="Client Updates" icon="Send" compact={compact} featureEnabled={features.clientUpdates} />
        </NavSection>
      </nav>

      {/* Bottom utilities */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: compact ? 'center' : 'space-between',
          flexDirection: compact ? 'column' : 'row',
          gap: 4,
          paddingTop: 10,
          borderTop: '1px solid var(--hairline)',
          marginTop: 8,
        }}
      >
        <IconButton
          icon={themeMode === 'light' ? 'Moon' : 'Sun'}
          label={themeMode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          size={32}
          iconSize={16}
          onClick={toggleTheme}
        />
        <IconButton
          icon="HelpCircle"
          label="Keyboard shortcuts (?)"
          size={32}
          iconSize={16}
          onClick={() => setShortcutsOpen(true)}
        />
        <IconButton
          icon="Settings"
          label="Settings"
          size={32}
          iconSize={16}
          onClick={() => navigate('/settings/profile')}
        />
      </div>
    </aside>
  );
};
