import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { FeatureFlags, PlanTier } from '../types/monodesk';

const SETTINGS_GROUPS = [
  {
    title: 'Account',
    items: [
      { to: '/settings/profile', label: 'Profile' },
      { to: '/settings/business', label: 'Business & Branding' },
      { to: '/settings/teams', label: 'Teams' },
      { to: '/settings/plans', label: 'Plans' },
      { to: '/settings/billing', label: 'Billing' },
    ],
  },
  {
    title: 'Workspace',
    items: [
      { to: '/settings/features', label: 'Features & Flags' },
      { to: '/settings/integrations', label: 'Integrations' },
      { to: '/settings/mcp', label: 'MCP Server' },
      { to: '/settings/calendar', label: 'Calendar' },
      { to: '/settings/localisation', label: 'Localisation' },
    ],
  },
  {
    title: 'Discovery Onboarding',
    items: [
      { to: '/settings/discovery/positioning', label: '1. Positioning' },
      { to: '/settings/discovery/services', label: '2. Services' },
      { to: '/settings/discovery/clients', label: '3. Ideal Clients' },
      { to: '/settings/discovery/exclusions', label: '4. Exclusions' },
      { to: '/settings/discovery/experience', label: '5. Experience' },
      { to: '/settings/discovery/meeting-host', label: '6. Meeting Host' },
    ],
  },
  {
    title: 'Modules',
    items: [
      { to: '/settings/projects', label: 'Projects' },
      { to: '/settings/time-tracking', label: 'Time Tracking' },
      { to: '/settings/proposals', label: 'Proposals' },
      { to: '/settings/invoices', label: 'Invoices' },
      { to: '/settings/emails', label: 'Emails' },
    ],
  },
  {
    title: 'Data & Support',
    items: [
      { to: '/settings/data', label: 'Data Export' },
      { to: '/settings/tutorials', label: 'Tutorials' },
      { to: '/settings/support', label: 'Support' },
      { to: '/settings/under-the-hood', label: 'Under the Hood' },
    ],
  },
];

const DISCOVERY_STEPS = [
  'positioning',
  'services',
  'clients',
  'exclusions',
  'experience',
  'meeting-host',
] as const;

export const SettingsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const userName = useAppStore((s) => s.userName);
  const userEmail = useAppStore((s) => s.userEmail);
  const logout = useAppStore((s) => s.logout);
  const branding = useAppStore((s) => s.branding);
  const updateBranding = useAppStore((s) => s.updateBranding);
  const features = useAppStore((s) => s.features);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const plan = useAppStore((s) => s.plan);
  const setPlan = useAppStore((s) => s.setPlan);
  const discovery = useAppStore((s) => s.discovery);
  const updateDiscovery = useAppStore((s) => s.updateDiscovery);
  const addToast = useAppStore((s) => s.addToast);

  const [servicesInput, setServicesInput] = useState(discovery.services.join(', '));

  const path = location.pathname;
  const discoveryMatch = DISCOVERY_STEPS.find((step) => path.includes(`/settings/discovery/${step}`));
  const isDiscoveryRoot = path === '/settings/discovery';

  const renderContent = () => {
    if (path.includes('/settings/business')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Business &amp; Workspace Branding</h2>
          <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
            These tokens propagate live into your proposals, invoices, emails, and public client portals.
          </p>
          <Input
            label="Workspace name"
            value={branding.workspaceName}
            onChange={(e) => updateBranding({ workspaceName: e.target.value, logoText: e.target.value })}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Select
              label="Primary font"
              value={branding.primaryFont}
              onChange={(v) => updateBranding({ primaryFont: v })}
              options={[
                { value: 'Geist', label: 'Geist Sans' },
                { value: 'Inter', label: 'Inter' },
                { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans' },
              ]}
            />
            <Select
              label="Heading font"
              value={branding.headingFont}
              onChange={(v) => updateBranding({ headingFont: v })}
              options={[
                { value: 'Geist', label: 'Geist Sans' },
                { value: 'Georgia', label: 'Editorial Serif' },
                { value: 'Geist Mono', label: 'Geist Mono' },
              ]}
            />
          </div>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
              <input
                type="color"
                value={branding.brandColor}
                onChange={(e) => updateBranding({ brandColor: e.target.value })}
                style={{ width: 36, height: 36 }}
              />
              Brand color ({branding.brandColor})
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
              <input
                type="color"
                value={branding.accentColor}
                onChange={(e) => updateBranding({ accentColor: e.target.value })}
                style={{ width: 36, height: 36 }}
              />
              Highlighter ({branding.accentColor})
            </label>
          </div>
          <Button size="sm" onClick={() => addToast('Branding updated across workspace', 'success')}>
            Save branding
          </Button>
        </Card>
      );
    }

    if (path.includes('/settings/features')) {
      const featureList: { key: keyof FeatureFlags; label: string; desc: string }[] = [
        { key: 'leads', label: 'Leads Pipeline', desc: 'Kanban stages and one-click conversion' },
        { key: 'proposals', label: 'Proposals', desc: 'Branded proposals with open tracking and e-sign' },
        { key: 'research', label: 'Client Researcher', desc: 'Brand, market, and competitor reports' },
        { key: 'meetings', label: 'Meeting Assistant', desc: 'Pre-call agendas, notes, and recaps' },
        { key: 'discover', label: 'Discover Onboarding', desc: '6-step positioning & service setup' },
        { key: 'coworker', label: 'Co-worker AI', desc: 'Agent mode connected to workspace data' },
      ];
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Feature Flags</h2>
          <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
            Toggle sidebar modules on or off. Disabled items are removed from navigation.
          </p>
          {featureList.map((f) => (
            <div
              key={f.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: radius.lg,
                backgroundColor: 'var(--surface-tint)',
              }}
            >
              <div>
                <div style={{ ...typography.bodyMedium }}>{f.label}</div>
                <div style={{ ...typography.captionSmall }}>{f.desc}</div>
              </div>
              <Button
                size="sm"
                variant={features[f.key] ? 'primary' : 'secondary'}
                onClick={() => toggleFeature(f.key)}
              >
                {features[f.key] ? 'Enabled' : 'Disabled'}
              </Button>
            </div>
          ))}
        </Card>
      );
    }

    if (path.includes('/settings/plans') || path.includes('/settings/billing')) {
      const tiers: { tier: PlanTier; price: string; limits: string }[] = [
        { tier: 'Free', price: '$0/mo', limits: '2 clients · 3 leads · 2 proposals · 1 seat' },
        { tier: 'Core', price: '$24/mo', limits: '15 clients · Unlimited leads & proposals · 3 seats' },
        { tier: 'Pro', price: '$49/mo', limits: 'Unlimited clients, proposals, Co-worker AI & MCP · +$15/seat' },
      ];
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Plans &amp; Billing</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            {tiers.map((t) => (
              <Card
                key={t.tier}
                subtle
                style={{
                  border: plan === t.tier ? '1.5px solid var(--blue-ribbon)' : '1px solid transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ ...typography.h4 }}>{t.tier}</span>
                  {plan === t.tier && <Badge tone="blue">Current</Badge>}
                </div>
                <div style={{ ...typography.h2 }}>{t.price}</div>
                <p style={{ ...typography.caption, margin: 0 }}>{t.limits}</p>
                <Button
                  size="sm"
                  variant={plan === t.tier ? 'secondary' : 'primary'}
                  onClick={() => {
                    setPlan(t.tier);
                    addToast(`Switched to ${t.tier} plan`, 'success');
                  }}
                >
                  {plan === t.tier ? 'Active' : `Choose ${t.tier}`}
                </Button>
              </Card>
            ))}
          </div>
        </Card>
      );
    }

    if (discoveryMatch || isDiscoveryRoot) {
      const currentStep = discoveryMatch ?? 'positioning';
      const stepIdx = DISCOVERY_STEPS.indexOf(currentStep);
      const nextStep = DISCOVERY_STEPS[stepIdx + 1];
      const prevStep = DISCOVERY_STEPS[stepIdx - 1];

      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ ...typography.caption }}>Step {stepIdx + 1} of 6 · Discover Onboarding</span>
              <h2 style={{ ...typography.h3, margin: '4px 0 0', textTransform: 'capitalize' }}>
                {currentStep.replace('-', ' ')}
              </h2>
            </div>
            <Badge tone={discovery.completed ? 'green' : 'blue'}>
              {discovery.completed ? 'Completed' : 'In Progress'}
            </Badge>
          </div>

          {currentStep === 'positioning' && (
            <Textarea
              label="Studio positioning statement"
              value={discovery.positioning}
              onChange={(e) => updateDiscovery({ positioning: e.target.value })}
            />
          )}
          {currentStep === 'services' && (
            <Input
              label="Core services (comma-separated)"
              value={servicesInput}
              onChange={(e) => {
                setServicesInput(e.target.value);
                updateDiscovery({
                  services: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                });
              }}
            />
          )}
          {currentStep === 'clients' && (
            <Textarea
              label="Ideal client profile"
              value={discovery.idealClients}
              onChange={(e) => updateDiscovery({ idealClients: e.target.value })}
            />
          )}
          {currentStep === 'exclusions' && (
            <Textarea
              label="Exclusions (industries or work you decline)"
              value={discovery.exclusions}
              onChange={(e) => updateDiscovery({ exclusions: e.target.value })}
            />
          )}
          {currentStep === 'experience' && (
            <Input
              label="Years of experience"
              value={discovery.experienceYears}
              onChange={(e) => updateDiscovery({ experienceYears: e.target.value })}
            />
          )}
          {currentStep === 'meeting-host' && (
            <Input
              label="Default meeting host link"
              value={discovery.meetingHost}
              onChange={(e) => updateDiscovery({ meetingHost: e.target.value })}
            />
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8 }}>
            <Button
              variant="secondary"
              disabled={!prevStep}
              onClick={() => prevStep && navigate(`/settings/discovery/${prevStep}`)}
            >
              Back
            </Button>
            {nextStep ? (
              <Button onClick={() => navigate(`/settings/discovery/${nextStep}`)}>
                Save &amp; Continue
              </Button>
            ) : (
              <Button
                onClick={() => {
                  updateDiscovery({ completed: true });
                  addToast('Discovery onboarding saved!', 'success');
                }}
              >
                Complete Discovery
              </Button>
            )}
          </div>
        </Card>
      );
    }

    // Default Profile / generic settings section
    return (
      <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ ...typography.h3, margin: 0 }}>
          {path.split('/').pop()?.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Profile'}
        </h2>
        <Input label="Display name" defaultValue={userName} />
        <Input label="Email address" defaultValue={userEmail} disabled />
        <div style={{ display: 'flex', gap: 8, paddingTop: 8 }}>
          <Button size="sm" onClick={() => addToast('Settings saved', 'success')}>
            Save changes
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Sign out
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <header>
        <p style={{ ...typography.caption, margin: '0 0 6px' }}>Workspace configuration</p>
        <h1 style={{ ...typography.h1, margin: 0 }}>Settings</h1>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 240px) 1fr', gap: 20, alignItems: 'start' }}>
        <Card padding={10} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {SETTINGS_GROUPS.map((group) => (
            <div key={group.title} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div
                style={{
                  padding: '4px 10px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--type-40)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                }}
              >
                {group.title}
              </div>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  style={({ isActive }) => ({
                    padding: '7px 10px',
                    borderRadius: radius.xs,
                    backgroundColor: isActive ? 'var(--active-nav-bg)' : 'transparent',
                    color: isActive ? 'var(--blue-ribbon)' : 'var(--type)',
                    fontSize: 13,
                    fontWeight: isActive ? 600 : 500,
                    textDecoration: 'none',
                  })}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </Card>

        <div>{renderContent()}</div>
      </div>
    </div>
  );
};
