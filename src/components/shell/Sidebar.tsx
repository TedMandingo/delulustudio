import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { Icon } from '../icons/Icon';
import { IconButton } from '../ui/IconButton';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Avatar } from '../ui/Avatar';
import { NavItem } from './NavItem';
import { NavSection } from './NavSection';
import { radius, shadow, size, motion } from '../../theme/tokens';
import type { FeatureFlags } from '../../types/monodesk';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const compact = useAppStore((s) => s.sidebarCompact);
  const setCompact = useAppStore((s) => s.setSidebarCompact);
  const features = useAppStore((s) => s.features);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const branding = useAppStore((s) => s.branding);
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const clients = useAppStore((s) => s.clients);
  const invoices = useAppStore((s) => s.invoices);
  const activity = useAppStore((s) => s.activity);
  const themeMode = useAppStore((s) => s.themeMode);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);
  const startTimer = useAppStore((s) => s.startTimer);
  const agentMessages = useAppStore((s) => s.agentMessages);

  const [timerModalOpen, setTimerModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [customiseOpen, setCustomiseOpen] = useState(false);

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
          <NavItem to="/client-portal" label="Client Portals" icon="Globe" compact={compact} featureEnabled={features.clientPortals} />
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
          position: 'relative',
        }}
      >
        <IconButton
          icon="Timer"
          label="Start timer"
          size={30}
          iconSize={15}
          onClick={() => setTimerModalOpen(true)}
        />
        {features.sidebarNotifications && (
          <IconButton
            icon="AlertCircle"
            label="Notifications"
            size={30}
            iconSize={15}
            onClick={() => setNotifOpen((o) => !o)}
          />
        )}
        {features.sidebarCustomise && (
          <IconButton
            icon="Sparkles"
            label="Customise sidebar"
            size={30}
            iconSize={15}
            onClick={() => setCustomiseOpen(true)}
          />
        )}
        <IconButton
          icon={themeMode === 'light' ? 'Moon' : 'Sun'}
          label={themeMode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          size={30}
          iconSize={15}
          onClick={toggleTheme}
        />
        <IconButton
          icon="HelpCircle"
          label="Keyboard shortcuts (?)"
          size={30}
          iconSize={15}
          onClick={() => setShortcutsOpen(true)}
        />
        <IconButton
          icon="Settings"
          label="Settings"
          size={30}
          iconSize={15}
          onClick={() => navigate('/settings/profile')}
        />

        {notifOpen && (
          <div
            style={{
              position: 'absolute',
              bottom: 44,
              left: 0,
              width: 260,
              padding: 12,
              borderRadius: radius.lg,
              backgroundColor: 'var(--surface-white)',
              boxShadow: shadow.elevated,
              border: '1px solid var(--hairline)',
              zIndex: 80,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>Notifications</span>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--type-60)' }}
              >
                ×
              </button>
            </div>
            {activity.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--type-60)' }}>You&apos;re all caught up.</div>
            ) : (
              activity.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate(ev.route);
                  }}
                  style={{
                    border: 'none',
                    backgroundColor: 'var(--surface-tint)',
                    borderRadius: radius.xs,
                    padding: '8px 10px',
                    textAlign: 'left',
                    fontSize: 12,
                    color: 'var(--type)',
                    cursor: 'pointer',
                  }}
                >
                  <div>{ev.text}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--type-40)', marginTop: 2 }}>{ev.timeAgo}</div>
                </button>
              ))
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setNotifOpen(false);
                navigate('/settings/emails');
              }}
            >
              View all notifications
            </Button>
          </div>
        )}
      </div>

      {/* Start Timer Picker Modal */}
      <Modal open={timerModalOpen} onClose={() => setTimerModalOpen(false)} title="Start timer" maxWidth={420}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {tasks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                startTimer(t.id);
                setTimerModalOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: radius.xs,
                border: 'none',
                backgroundColor: 'var(--surface-tint)',
                color: 'var(--type)',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span>{t.title}</span>
              <Icon name="Play" size={14} color="var(--blue-ribbon)" />
            </button>
          ))}
        </div>
      </Modal>

      {/* Customise Sidebar Modal */}
      <Modal
        open={customiseOpen}
        onClose={() => setCustomiseOpen(false)}
        title="Customise"
        subtitle="Features and sidebar"
        maxWidth={440}
        footer={
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setCustomiseOpen(false);
              navigate('/settings/features');
            }}
          >
            All feature settings
          </Button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(
            [
              ['today', 'Today'],
              ['leads', 'Leads'],
              ['research', 'Research'],
              ['meetings', 'Meetings'],
              ['proposals', 'Proposals'],
              ['planner', 'Planner'],
              ['timeTracking', 'Time Tracking'],
              ['invoices', 'Invoices'],
              ['coworker', 'Co-worker'],
              ['clientPortals', 'Client Portals'],
              ['clientUpdates', 'Client Updates'],
              ['sidebarCounts', 'Counts in the sidebar'],
            ] as [keyof FeatureFlags, string][]
          ).map(([key, label]) => (
            <label
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: radius.xs,
                backgroundColor: 'var(--surface-tint)',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <span>{label}</span>
              <input
                type="checkbox"
                checked={features[key]}
                onChange={() => toggleFeature(key)}
                style={{ width: 16, height: 16, accentColor: 'var(--blue-ribbon)' }}
              />
            </label>
          ))}
        </div>
      </Modal>
    </aside>
  );
};
