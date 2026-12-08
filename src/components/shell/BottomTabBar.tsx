import React from 'react';
import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from '../icons/Icon';
import { useAppStore } from '../../store/useAppStore';

const tabs: { to: string; label: string; icon: IconName; action?: 'search' }[] = [
  { to: '/today', label: 'Home', icon: 'Home' },
  { to: '#search', label: 'Search', icon: 'Search', action: 'search' },
  { to: '/projects', label: 'Projects', icon: 'FolderKanban' },
  { to: '/planner', label: 'Calendar', icon: 'CalendarClock' },
  { to: '/clients', label: 'Team', icon: 'Users' },
];

export const BottomTabBar: React.FC = () => {
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);

  return (
    <nav
      className="mobile-only"
      aria-label="Mobile bottom navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
        backgroundColor: 'var(--surface-white)',
        borderTop: '1px solid var(--hairline)',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 40,
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {tabs.map((tab) =>
        tab.action === 'search' ? (
          <button
            key={tab.label}
            type="button"
            aria-label="Search"
            onClick={() => setCommandPaletteOpen(true)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              background: 'none',
              border: 'none',
              color: 'var(--type)',
              fontSize: 10,
              fontWeight: 600,
              cursor: 'pointer',
              padding: 6,
            }}
          >
            <Icon name={tab.icon} size={20} color="var(--type)" />
            <span>{tab.label}</span>
          </button>
        ) : (
          <NavLink
            key={tab.to}
            to={tab.to}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              color: isActive ? 'var(--blue-ribbon)' : 'var(--type)',
              fontSize: 10,
              fontWeight: 600,
              textDecoration: 'none',
              padding: 6,
            })}
          >
            {({ isActive }) => (
              <>
                <Icon
                  name={tab.icon}
                  size={20}
                  color={isActive ? 'var(--blue-ribbon)' : 'var(--type)'}
                />
                <span>{tab.label}</span>
              </>
            )}
          </NavLink>
        )
      )}
    </nav>
  );
};
