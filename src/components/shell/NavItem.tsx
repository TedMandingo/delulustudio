import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from '../icons/Icon';
import { NavBadge } from './NavBadge';
import { radius, motion } from '../../theme/tokens';

export interface NavItemProps {
  to: string;
  label: string;
  icon: IconName;
  badgeCount?: number;
  compact?: boolean;
  featureEnabled?: boolean;
}

export const NavItem: React.FC<NavItemProps> = ({
  to,
  label,
  icon,
  badgeCount,
  compact = false,
  featureEnabled = true,
}) => {
  const [hovered, setHovered] = useState(false);

  if (!featureEnabled) return null;

  return (
    <NavLink
      to={to}
      title={compact ? label : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        justifyContent: compact ? 'center' : 'space-between',
        gap: 10,
        height: 36,
        padding: compact ? '0 8px' : '0 12px',
        borderRadius: radius.lg,
        backgroundColor: isActive
          ? 'var(--active-nav-bg)'
          : hovered
            ? 'var(--nav-hover)'
            : 'transparent',
        color: isActive ? 'var(--blue-ribbon)' : 'var(--type)',
        fontSize: 13.5,
        fontWeight: isActive ? 600 : 500,
        transition: `background-color ${motion.fast}, color ${motion.fast}`,
        textDecoration: 'none',
      })}
    >
      {({ isActive }) => (
        <>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <Icon
              name={icon}
              size={18}
              color={isActive ? 'var(--blue-ribbon)' : 'var(--type-60)'}
            />
            {!compact && (
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {label}
              </span>
            )}
          </span>
          {!compact && typeof badgeCount === 'number' && (
            <NavBadge count={badgeCount} active={isActive} />
          )}
        </>
      )}
    </NavLink>
  );
};
