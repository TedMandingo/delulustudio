import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Icon } from '../components/icons/Icon';
import { radius } from '../theme/tokens';
import { typography } from '../theme/typography';
import type { FeatureFlags, PlanTier } from '../types/monodesk';

const SETTINGS_GROUPS = [
  {
    title: 'You',
    items: [
      { to: '/settings/profile', label: 'Profile' },
      { to: '/settings/emails', label: 'Notifications' },
    ],
  },
  {
    title: 'Workspace',
    items: [
      { to: '/settings/business', label: 'Branding' },
      { to: '/settings/localisation', label: 'Localisation' },
      { to: '/settings/teams', label: 'Team' },
      { to: '/settings/features', label: 'Features' },
      { to: '/settings/billing', label: 'Billing' },
    ],
  },
  {
    title: 'Feature settings',
    items: [
      { to: '/settings/discovery/positioning', label: 'Research & Meetings' },
      { to: '/settings/projects', label: 'Projects settings' },
      { to: '/settings/proposals/contact', label: 'Proposals settings' },
      { to: '/settings/invoices', label: 'Invoices settings' },
      { to: '/settings/calendar', label: 'Calendar settings' },
      { to: '/settings/time-tracking', label: 'Time tracking settings' },
    ],
  },
  {
    title: 'More',
    items: [
      { to: '/settings/data', label: 'Data & import' },
      { to: '/settings/support', label: 'Support' },
      { to: '/settings/tutorials', label: 'Tutorials' },
      { to: '/settings/mcp', label: 'MCP Server' },
      { to: '/settings/integrations', label: 'Integrations' },
      { to: '/settings/under-the-hood', label: 'Under the hood' },
    ],
  },
];

const DISCOVERY_TABS = [
  { id: 'positioning', label: 'Positioning' },
  { id: 'services', label: 'Specialisations' },
  { id: 'exclusions', label: "Won't take on" },
  { id: 'clients', label: 'Ideal clients' },
  { id: 'experience', label: 'Experience' },
  { id: 'meeting-host', label: 'Meeting host' },
] as const;

const PROPOSAL_TABS = [
  { id: 'contact', label: 'Contact Details' },
  { id: 'branding', label: 'Branding' },
  { id: 'positioning', label: 'Positioning & About' },
  { id: 'currency', label: 'Currency & Tax' },
  { id: 'services', label: 'Services & Rates' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'numbering', label: 'Proposal numbers' },
] as const;

const SPECIALISATIONS = [
  'Branding', 'UI / UX', 'Web Development', 'Illustration',
  'Photography', 'Video', 'Marketing', 'Motion',
  'Audio', 'Editorial', 'Type Design', 'Game Design',
];

const HARD_NOS = [
  'Crypto / NFTs', 'Gambling', 'Logo contests', 'Spec work',
  'MLM / Pyramid schemes', 'Political campaigns', 'Adult content', 'Tobacco',
  'Firearms', 'Fossil fuels', 'Fast fashion', 'Other',
];

const IDEAL_CLIENT_TYPES = [
  'Startups', 'Small business', 'Enterprise', 'Non-profit',
  'E-commerce', 'Education', 'Agencies', 'Personal Brands',
  'SaaS / Tech', 'Hospitality', 'Healthcare', 'Other',
];

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    style={{
      width: 38,
      height: 22,
      borderRadius: 999,
      border: 'none',
      padding: 2,
      backgroundColor: checked ? 'var(--blue-ribbon)' : 'var(--gray4)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: checked ? 'flex-end' : 'flex-start',
      cursor: 'pointer',
      flexShrink: 0,
    }}
  >
    <span style={{ width: 18, height: 18, borderRadius: 999, backgroundColor: '#FFFFFF' }} />
  </button>
);

export const SettingsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const userId = useAppStore((s) => s.userId);
  const userName = useAppStore((s) => s.userName);
  const preferredName = useAppStore((s) => s.preferredName);
  const userEmail = useAppStore((s) => s.userEmail);
  const coworkerAvatar = useAppStore((s) => s.coworkerAvatar);
  const sidebarLogoMark = useAppStore((s) => s.sidebarLogoMark);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const logout = useAppStore((s) => s.logout);

  const branding = useAppStore((s) => s.branding);
  const updateBranding = useAppStore((s) => s.updateBranding);
  const features = useAppStore((s) => s.features);
  const toggleFeature = useAppStore((s) => s.toggleFeature);
  const plan = useAppStore((s) => s.plan);
  const setPlan = useAppStore((s) => s.setPlan);
  const discovery = useAppStore((s) => s.discovery);
  const updateDiscovery = useAppStore((s) => s.updateDiscovery);

  const onboardingComplete = useAppStore((s) => s.onboardingComplete);
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const showTimerInTab = useAppStore((s) => s.showTimerInTab);
  const setShowTimerInTab = useAppStore((s) => s.setShowTimerInTab);
  const emailCoworkerEnabled = useAppStore((s) => s.emailCoworkerEnabled);
  const setEmailCoworkerEnabled = useAppStore((s) => s.setEmailCoworkerEnabled);
  const autoAdvanceAgenda = useAppStore((s) => s.autoAdvanceAgenda);
  const setAutoAdvanceAgenda = useAppStore((s) => s.setAutoAdvanceAgenda);

  const country = useAppStore((s) => s.country);
  const defaultCurrency = useAppStore((s) => s.defaultCurrency);
  const taxSystem = useAppStore((s) => s.taxSystem);
  const defaultTaxRate = useAppStore((s) => s.defaultTaxRate);
  const setLocalisation = useAppStore((s) => s.setLocalisation);

  const projectTypes = useAppStore((s) => s.projectTypes);
  const addProjectType = useAppStore((s) => s.addProjectType);
  const renameProjectType = useAppStore((s) => s.renameProjectType);
  const removeProjectType = useAppStore((s) => s.removeProjectType);

  const teamMembers = useAppStore((s) => s.teamMembers);
  const inviteTeamMember = useAppStore((s) => s.inviteTeamMember);
  const updateMemberRole = useAppStore((s) => s.updateMemberRole);
  const itemLibrary = useAppStore((s) => s.itemLibrary);
  const addToItemLibrary = useAppStore((s) => s.addToItemLibrary);
  const addToast = useAppStore((s) => s.addToast);

  const [promoHidden, setPromoHidden] = useState(false);
  const [nameInput, setNameInput] = useState(userName);
  const [prefInput, setPrefInput] = useState(preferredName);
  const [newProjType, setNewProjType] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [mcpTool, setMcpTool] = useState<'Claude Code' | 'Claude' | 'Cursor' | 'ChatGPT' | 'Other'>('Claude Code');
  const [importEntity, setImportEntity] = useState<'Clients' | 'Leads' | 'Projects' | 'Tasks' | 'Time entries'>('Clients');
  const [selectedExclusions, setSelectedExclusions] = useState<string[]>(['Crypto / NFTs', 'Spec work']);
  const [selectedClientTypes, setSelectedClientTypes] = useState<string[]>(['Startups', 'SaaS / Tech']);
  const [expLevel, setExpLevel] = useState('Seasoned professional 6-10 years');
  const [propNumberMode, setPropNumberMode] = useState<'default' | 'custom'>('default');
  const [invNumberMode, setInvNumberMode] = useState<'default' | 'custom'>('default');
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceRate, setNewServiceRate] = useState('2500');
  const [portalSubMode, setPortalSubMode] = useState<'all' | 'choose' | 'off'>('all');
  const [deleteEmailConfirm, setDeleteEmailConfirm] = useState('');

  const path = location.pathname;

  const renderContent = () => {
    // 1. UNDER THE HOOD
    if (path.includes('/settings/under-the-hood')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ ...typography.h3, margin: 0 }}>Under the Hood</h2>
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
                Developer tools for testing and debugging
              </p>
            </div>
            <Badge tone="orange">Admin Only</Badge>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              padding: 14,
              borderRadius: radius.lg,
              backgroundColor: 'var(--surface-tint)',
            }}
          >
            <div>
              <div style={{ ...typography.labelSmall }}>User ID</div>
              <div style={{ ...typography.monoSmall, color: 'var(--type-60)', marginTop: 4 }}>{userId}</div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              leadingIcon="Copy"
              onClick={() => {
                navigator.clipboard?.writeText(userId);
                addToast('User ID copied to clipboard', 'success');
              }}
            >
              Copy
            </Button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: 14,
              borderRadius: radius.lg,
              backgroundColor: 'var(--surface-tint)',
            }}
          >
            <div>
              <div style={{ ...typography.labelSmall }}>Onboarding Complete</div>
              <div style={{ ...typography.captionSmall, marginTop: 3 }}>
                Toggle on to skip the onboarding experience.
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Badge tone={onboardingComplete ? 'green' : 'neutral'}>
                {onboardingComplete ? 'Complete' : 'Incomplete'}
              </Badge>
              <ToggleSwitch
                checked={onboardingComplete}
                onChange={() => setOnboardingComplete(!onboardingComplete)}
                label="Toggle onboarding complete"
              />
            </div>
          </div>
        </Card>
      );
    }

    // 2. FEATURES
    if (path.includes('/settings/features')) {
      const groups: { group: string; items: { key: keyof FeatureFlags; label: string; desc: string }[] }[] = [
        {
          group: 'Daily',
          items: [{ key: 'today', label: 'Today', desc: 'A daily brief of what needs your attention.' }],
        },
        {
          group: 'Win Work',
          items: [
            { key: 'leads', label: 'Leads', desc: 'Track possible work from first contact until you win or lose it.' },
            { key: 'research', label: 'Research', desc: 'Research reports on a client or lead, written for you in the background.' },
            { key: 'meetings', label: 'Meetings', desc: 'Plan meeting agendas, capture answers and keep the recap.' },
            { key: 'proposals', label: 'Proposals', desc: 'Write proposals and send them to clients to accept.' },
          ],
        },
        {
          group: 'Deliver Work',
          items: [
            { key: 'recentProjects', label: 'Recent projects', desc: 'Your three most recently opened projects under Projects in the sidebar.' },
            { key: 'planner', label: 'Planner', desc: 'Schedule tasks on a calendar alongside your other commitments.' },
            { key: 'timeTracking', label: 'Time Tracking', desc: 'Run a timer or log hours against tasks and projects.' },
            { key: 'invoices', label: 'Invoices', desc: 'Create invoices, send them and see what has been paid.' },
            { key: 'coworker', label: 'Co-worker', desc: 'The Co-worker row in the sidebar. Co-worker stays available everywhere else.' },
          ],
        },
        {
          group: 'Relationships',
          items: [
            { key: 'clientPortals', label: 'Client Portals', desc: 'A shared space where clients see deliverables and send requests.' },
            { key: 'clientUpdates', label: 'Client Updates', desc: 'Send clients regular progress updates on their projects.' },
          ],
        },
        {
          group: 'Sidebar',
          items: [
            { key: 'sidebarSearch', label: 'Search', desc: 'The search button in the sidebar. The keyboard shortcut still works.' },
            { key: 'sidebarNotifications', label: 'Notifications', desc: 'The notifications bell and its badge. Notifications and emails still arrive.' },
            { key: 'sidebarCounts', label: 'Counts in the sidebar', desc: 'The numbers next to sidebar items, such as open leads. Nothing else changes.' },
            { key: 'sidebarCustomise', label: 'Customise', desc: 'The Customise button in the sidebar. You can always change these here in Settings, Features.' },
          ],
        },
      ];

      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <h2 style={{ ...typography.h3, margin: 0 }}>Which features do you want to use?</h2>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
              Turn features on or off for yourself in this workspace. Turning one off hides it from your sidebar and everywhere else it appears. Nothing is deleted, and you can turn it back on at any time.
            </p>
          </div>

          {groups.map((grp) => (
            <div key={grp.group} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ ...typography.labelSmall, color: 'var(--type-60)' }}>{grp.group}</div>
              {grp.items.map((item) => (
                <label
                  key={item.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: radius.lg,
                    backgroundColor: 'var(--surface-tint)',
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div style={{ ...typography.bodyMedium }}>{item.label}</div>
                    <div style={{ ...typography.captionSmall }}>{item.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={features[item.key]}
                    onChange={() => toggleFeature(item.key)}
                    style={{ width: 18, height: 18, accentColor: 'var(--blue-ribbon)', cursor: 'pointer' }}
                  />
                </label>
              ))}
            </div>
          ))}

          <p style={{ ...typography.captionSmall, margin: 0 }}>
            Notes · Dashboard, Projects and Clients are always on.
          </p>
        </Card>
      );
    }

    // 3. PROFILE
    if (path.includes('/settings/profile')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Profile</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Full Name" value={nameInput} onChange={(e) => setNameInput(e.target.value)} />
            <Input
              label="Preferred Name (optional)"
              value={prefInput}
              onChange={(e) => setPrefInput(e.target.value)}
              placeholder="What should Co-worker call you?"
            />
          </div>
          <Input
            label="Email (Your sign-in email. It can't be changed here.)"
            value={userEmail}
            disabled
          />

          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 8 }}>Appearance</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                size="sm"
                variant={themeMode === 'light' ? 'primary' : 'secondary'}
                leadingIcon="Sun"
                onClick={() => setThemeMode('light')}
              >
                Light
              </Button>
              <Button
                size="sm"
                variant={themeMode === 'dark' ? 'primary' : 'secondary'}
                leadingIcon="Moon"
                onClick={() => setThemeMode('dark')}
              >
                Dark
              </Button>
            </div>
          </div>

          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 8 }}>Your Co-worker (12 avatars)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {Array.from({ length: 12 }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => updateProfile({ coworkerAvatar: idx })}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: radius.pill,
                    border: coworkerAvatar === idx ? '2px solid var(--blue-ribbon)' : '1px solid var(--hairline)',
                    backgroundColor: 'var(--surface-tint)',
                    color: 'var(--type)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  A{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 8 }}>MonoDesk Sidebar Logo (7 marks)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['M', '◆', '●', '▲', '■', '✦', '◎'].map((mark, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => updateProfile({ sidebarLogoMark: idx })}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: radius.xs,
                    border: sidebarLogoMark === idx ? '2px solid var(--blue-ribbon)' : '1px solid var(--hairline)',
                    backgroundColor: 'var(--surface-tint)',
                    color: 'var(--type)',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {mark}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8 }}>
            <Button
              size="sm"
              onClick={() => {
                updateProfile({ userName: nameInput, preferredName: prefInput });
                addToast('Profile saved', 'success');
              }}
            >
              Save
            </Button>
          </div>
        </Card>
      );
    }

    // 4. NOTIFICATIONS (/settings/emails)
    if (path.includes('/settings/emails')) {
      const categories = ['Tasks', 'Clients', 'Discover & Co-worker', 'Team & invoices', 'Summaries', 'From MonoDesk'];
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Notifications</h2>
          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 8 }}>Client portal email subscriptions</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(['all', 'choose', 'off'] as const).map((m) => (
                <Button
                  key={m}
                  size="sm"
                  variant={portalSubMode === m ? 'primary' : 'secondary'}
                  onClick={() => setPortalSubMode(m)}
                >
                  {m === 'all' ? 'All portals' : m === 'choose' ? 'Only portals I choose' : 'Off'}
                </Button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px 70px', fontSize: 11, fontWeight: 600, color: 'var(--type-60)', padding: '0 10px' }}>
              <span>Category</span>
              <span style={{ textAlign: 'center' }}>Email</span>
              <span style={{ textAlign: 'center' }}>In-app</span>
            </div>
            {categories.map((cat) => (
              <div
                key={cat}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 70px 70px',
                  alignItems: 'center',
                  padding: '10px',
                  borderRadius: radius.xs,
                  backgroundColor: 'var(--surface-tint)',
                }}
              >
                <span style={{ ...typography.bodySmall, fontWeight: 600 }}>{cat}</span>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <input type="checkbox" defaultChecked style={{ width: 16, height: 16, accentColor: 'var(--blue-ribbon)' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <input type="checkbox" defaultChecked style={{ width: 16, height: 16, accentColor: 'var(--blue-ribbon)' }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      );
    }

    // 5. BRANDING (/settings/business)
    if (path.includes('/settings/business')) {
      const fontPairings = [
        { label: 'Clean · Neutral · Professional', sub: 'Default', heading: 'Geist', body: 'Geist' },
        { label: 'Editorial · Luxury · Print', sub: 'Playfair Display + Inter', heading: 'Georgia', body: 'Inter' },
        { label: 'Tech · Studio · SaaS', sub: 'Space Grotesk + DM Sans', heading: 'Geist Mono', body: 'Geist' },
      ];
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h2 style={{ ...typography.h3, margin: 0 }}>Branding</h2>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
              Your business name, logos, and brand details used across MonoDesk
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input
              label="Business Name"
              value={branding.workspaceName}
              onChange={(e) => updateBranding({ workspaceName: e.target.value, logoText: e.target.value })}
            />
            <Input
              label="Website (optional)"
              value={branding.website ?? ''}
              onChange={(e) => updateBranding({ website: e.target.value })}
              placeholder="https://example.com"
            />
          </div>

          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 8 }}>Brand Colours</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
              <label style={colorCardStyle}>
                <input
                  type="color"
                  value={branding.brandColor}
                  onChange={(e) => updateBranding({ brandColor: e.target.value })}
                  style={{ width: 28, height: 28 }}
                />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Primary brand colour</div>
                  <div style={{ fontSize: 11, color: 'var(--type-60)' }}>{branding.brandColor}</div>
                </div>
              </label>
              <label style={colorCardStyle}>
                <input
                  type="color"
                  value={branding.accentColor}
                  onChange={(e) => updateBranding({ accentColor: e.target.value })}
                  style={{ width: 28, height: 28 }}
                />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Accent colour</div>
                  <div style={{ fontSize: 11, color: 'var(--type-60)' }}>{branding.accentColor}</div>
                </div>
              </label>
              <label style={colorCardStyle}>
                <input
                  type="color"
                  value={branding.backgroundColor ?? '#FFFFFF'}
                  onChange={(e) => updateBranding({ backgroundColor: e.target.value })}
                  style={{ width: 28, height: 28 }}
                />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Background colour</div>
                  <div style={{ fontSize: 11, color: 'var(--type-60)' }}>{branding.backgroundColor ?? '#FFFFFF'}</div>
                </div>
              </label>
            </div>
          </div>

          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 8 }}>Fonts</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 12 }}>
              {fontPairings.map((fp) => (
                <button
                  key={fp.label}
                  type="button"
                  onClick={() => updateBranding({ headingFont: fp.heading, primaryFont: fp.body })}
                  style={{
                    padding: 12,
                    borderRadius: radius.lg,
                    border:
                      branding.headingFont === fp.heading && branding.primaryFont === fp.body
                        ? '1.5px solid var(--blue-ribbon)'
                        : '1px solid var(--hairline)',
                    backgroundColor: 'var(--surface-tint)',
                    color: 'var(--type)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{fp.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--type-60)', marginTop: 2 }}>{fp.sub}</div>
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Select
                label="Headings"
                value={branding.headingFont}
                onChange={(v) => updateBranding({ headingFont: v })}
                options={[
                  { value: 'Geist', label: 'System sans (Geist)' },
                  { value: 'Georgia', label: 'Editorial Serif' },
                  { value: 'Geist Mono', label: 'Geist Mono' },
                ]}
              />
              <Select
                label="Body text"
                value={branding.primaryFont}
                onChange={(v) => updateBranding({ primaryFont: v })}
                options={[
                  { value: 'Geist', label: 'System sans (Geist)' },
                  { value: 'Inter', label: 'Inter' },
                  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans' },
                ]}
              />
            </div>
          </div>

          <div>
            <Button size="sm" onClick={() => addToast('Branding saved', 'success')}>
              Save
            </Button>
          </div>
        </Card>
      );
    }

    // 6. LOCALISATION
    if (path.includes('/settings/localisation')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Localisation</h2>
          <Select
            label="Country"
            value={country}
            onChange={(v) => setLocalisation({ country: v })}
            options={[
              { value: 'United States', label: 'United States' },
              { value: 'United Kingdom', label: 'United Kingdom' },
              { value: 'Canada', label: 'Canada' },
              { value: 'Germany', label: 'Germany' },
              { value: 'Australia', label: 'Australia' },
            ]}
          />
          <Select
            label="Currency"
            value={defaultCurrency}
            onChange={(v) => setLocalisation({ defaultCurrency: v })}
            options={[
              { value: 'USD', label: '$ USD - US Dollar' },
              { value: 'EUR', label: '€ EUR - Euro' },
              { value: 'GBP', label: '£ GBP - British Pound' },
              { value: 'CAD', label: 'CA$ CAD - Canadian Dollar' },
              { value: 'AUD', label: 'A$ AUD - Australian Dollar' },
            ]}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Select
              label="Tax system"
              value={taxSystem}
              onChange={(v) => setLocalisation({ taxSystem: v })}
              options={[
                { value: 'No tax', label: 'No tax' },
                { value: 'Sales Tax', label: 'Sales Tax' },
                { value: 'VAT', label: 'VAT' },
                { value: 'GST', label: 'GST' },
              ]}
            />
            <Input
              label="Tax rate (%)"
              type="number"
              disabled={taxSystem === 'No tax'}
              value={defaultTaxRate}
              onChange={(e) => setLocalisation({ defaultTaxRate: Number(e.target.value) || 0 })}
            />
          </div>
          <div>
            <Button size="sm" onClick={() => addToast('Localisation saved', 'success')}>
              Save
            </Button>
          </div>
        </Card>
      );
    }

    // 7. TEAM
    if (path.includes('/settings/teams')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ ...typography.h3, margin: 0 }}>Team</h2>
            <Badge tone="neutral">Current team: {branding.workspaceName}</Badge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {teamMembers.map((m) => (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-tint)',
                }}
              >
                <div>
                  <div style={{ ...typography.bodyMedium }}>{m.name}</div>
                  <div style={{ ...typography.captionSmall }}>{m.email}</div>
                </div>
                <Select
                  value={m.role}
                  onChange={(v) => updateMemberRole(m.id, v as 'Admin' | 'Editor' | 'Viewer')}
                  options={[
                    { value: 'Admin', label: 'Admin' },
                    { value: 'Editor', label: 'Editor' },
                    { value: 'Viewer', label: 'Viewer' },
                  ]}
                  style={{ width: 120 }}
                />
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!inviteName.trim() || !inviteEmail.trim()) return;
              inviteTeamMember(inviteName.trim(), inviteEmail.trim(), 'Editor');
              setInviteName('');
              setInviteEmail('');
            }}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'end' }}
          >
            <Input label="Name" value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="Samira Lee" />
            <Input label="Email" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="samira@studio.co" />
            <Button type="submit" size="md">Invite member</Button>
          </form>
        </Card>
      );
    }

    // 8. BILLING & PLANS
    if (path.includes('/settings/billing') || path.includes('/settings/plans')) {
      const tiers: { tier: PlanTier; price: string; limits: string }[] = [
        { tier: 'Free', price: '$0/mo', limits: '2 clients · 3 leads · 2 proposals · 1 seat' },
        { tier: 'Core', price: '$24/mo', limits: '15 clients · Unlimited leads & proposals · 3 seats' },
        { tier: 'Pro', price: '$49/mo', limits: 'Unlimited clients, proposals, Co-worker AI & MCP · +$15/seat' },
      ];
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ ...typography.h3, margin: 0 }}>Billing &amp; Plans</h2>
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
                Everything&apos;s unlocked — No plan: full access, as every customer has today.
              </p>
            </div>
            <Badge tone="lime">FULL ACCESS</Badge>
          </div>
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

    // 9. RESEARCH & MEETINGS (/settings/discovery/*)
    if (path.includes('/settings/discovery')) {
      const currentTab = DISCOVERY_TABS.find((t) => path.includes(`/settings/discovery/${t.id}`))?.id ?? 'positioning';
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h2 style={{ ...typography.h3, margin: 0 }}>Research and Meetings</h2>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
              How you position yourself when finding new work
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {DISCOVERY_TABS.map((t) => (
              <Button
                key={t.id}
                size="sm"
                variant={currentTab === t.id ? 'primary' : 'secondary'}
                onClick={() => navigate(`/settings/discovery/${t.id}`)}
              >
                {t.label}
              </Button>
            ))}
          </div>

          {currentTab === 'positioning' && (
            <Textarea
              label="Elevator pitch"
              value={discovery.positioning}
              onChange={(e) => updateDiscovery({ positioning: e.target.value })}
            />
          )}

          {currentTab === 'services' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {SPECIALISATIONS.map((spec) => {
                const active = discovery.services.includes(spec);
                return (
                  <Button
                    key={spec}
                    size="sm"
                    variant={active ? 'primary' : 'secondary'}
                    onClick={() => {
                      const next = active
                        ? discovery.services.filter((s) => s !== spec)
                        : [...discovery.services, spec];
                      updateDiscovery({ services: next });
                    }}
                  >
                    {spec}
                  </Button>
                );
              })}
            </div>
          )}

          {currentTab === 'exclusions' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {HARD_NOS.map((item) => {
                const active = selectedExclusions.includes(item);
                return (
                  <Button
                    key={item}
                    size="sm"
                    variant={active ? 'destructive' : 'secondary'}
                    onClick={() =>
                      setSelectedExclusions((prev) =>
                        active ? prev.filter((x) => x !== item) : [...prev, item]
                      )
                    }
                  >
                    {item}
                  </Button>
                );
              })}
            </div>
          )}

          {currentTab === 'clients' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {IDEAL_CLIENT_TYPES.map((ct) => {
                const active = selectedClientTypes.includes(ct);
                return (
                  <Button
                    key={ct}
                    size="sm"
                    variant={active ? 'primary' : 'secondary'}
                    onClick={() =>
                      setSelectedClientTypes((prev) =>
                        active ? prev.filter((x) => x !== ct) : [...prev, ct]
                      )
                    }
                  >
                    {ct}
                  </Button>
                );
              })}
            </div>
          )}

          {currentTab === 'experience' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              {[
                'Just starting out 0-2 years',
                'Getting my groove 3-5 years',
                'Seasoned professional 6-10 years',
                'Industry leader 10+ years',
              ].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExpLevel(lvl)}
                  style={{
                    padding: 14,
                    borderRadius: radius.lg,
                    border: expLevel === lvl ? '1.5px solid var(--blue-ribbon)' : '1px solid var(--hairline)',
                    backgroundColor: 'var(--surface-tint)',
                    color: 'var(--type)',
                    textAlign: 'left',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          )}

          {currentTab === 'meeting-host' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
                <div>
                  <div style={{ ...typography.bodyMedium }}>Auto-advance as I ask questions</div>
                  <div style={{ ...typography.captionSmall }}>Advancing the agenda automatically during calls</div>
                </div>
                <ToggleSwitch
                  checked={autoAdvanceAgenda}
                  onChange={() => setAutoAdvanceAgenda(!autoAdvanceAgenda)}
                  label="Auto-advance agenda"
                />
              </div>
              <Input
                label="Meeting host link"
                value={discovery.meetingHost}
                onChange={(e) => updateDiscovery({ meetingHost: e.target.value })}
              />
            </div>
          )}

          <div>
            <Button size="sm" onClick={() => addToast('Research & Meetings settings saved', 'success')}>
              Save
            </Button>
          </div>
        </Card>
      );
    }

    // 10. PROJECTS SETTINGS
    if (path.includes('/settings/projects')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ ...typography.h3, margin: 0 }}>Projects</h2>
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
                The project types your team picks from
              </p>
            </div>
            <Badge tone="neutral">{projectTypes.length} of 50</Badge>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {projectTypes.map((pt) => (
              <div
                key={pt}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: radius.lg,
                  backgroundColor: 'var(--surface-tint)',
                }}
              >
                <span style={{ ...typography.bodyMedium }}>{pt}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      const next = window.prompt('Rename project type:', pt);
                      if (next) renameProjectType(pt, next);
                    }}
                  >
                    Rename
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => removeProjectType(pt)}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addProjectType(newProjType);
              setNewProjType('');
            }}
            style={{ display: 'flex', gap: 8, alignItems: 'end' }}
          >
            <Input
              label="New project type"
              value={newProjType}
              onChange={(e) => setNewProjType(e.target.value)}
              placeholder="Add a project type, e.g. Podcast"
            />
            <Button type="submit">Add</Button>
          </form>
        </Card>
      );
    }

    // 11. PROPOSALS SETTINGS (/settings/proposals/*)
    if (path.includes('/settings/proposals')) {
      const currentTab = PROPOSAL_TABS.find((t) => path.includes(`/settings/proposals/${t.id}`))?.id ?? 'contact';
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h2 style={{ ...typography.h3, margin: 0 }}>Proposals</h2>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
              Your contact details and defaults for new proposals
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {PROPOSAL_TABS.map((t) => (
              <Button
                key={t.id}
                size="sm"
                variant={currentTab === t.id ? 'primary' : 'secondary'}
                onClick={() =>
                  navigate(t.id === 'branding' ? '/settings/business' : `/settings/proposals/${t.id}`)
                }
              >
                {t.label}
              </Button>
            ))}
          </div>

          {currentTab === 'contact' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input label="Name" defaultValue={userName} />
              <Input label="Email" defaultValue={userEmail} />
              <Input label="Phone" placeholder="+1 (555) 019-2834" />
              <Input label="Location" placeholder="New York, NY" />
            </div>
          )}

          {currentTab === 'positioning' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Input label="Page heading" defaultValue="Why us" />
              <Textarea label="Elevator pitch" defaultValue={discovery.positioning} />
            </div>
          )}

          {currentTab === 'currency' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ ...typography.bodySmall }}>
                  Country: {country} · Currency: {defaultCurrency} · Tax: {taxSystem}
                </span>
                <Button size="sm" variant="secondary" onClick={() => navigate('/settings/localisation')}>
                  Change in Localisation
                </Button>
              </div>
              <Input label="Default payment schedule" defaultValue="50% upfront, 50% on completion" />
            </div>
          )}

          {currentTab === 'services' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {itemLibrary.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)' }}>
                  <div>
                    <div style={{ ...typography.bodyMedium }}>{item.name}</div>
                    <div style={{ ...typography.captionSmall }}>{item.description}</div>
                  </div>
                  <span style={{ ...typography.monoSmall }}>${item.rate.toLocaleString()}</span>
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 8, alignItems: 'end' }}>
                <Input label="Service name" value={newServiceName} onChange={(e) => setNewServiceName(e.target.value)} />
                <Input label="Rate" type="number" value={newServiceRate} onChange={(e) => setNewServiceRate(e.target.value)} />
                <Button
                  size="md"
                  onClick={() => {
                    if (!newServiceName.trim()) return;
                    addToItemLibrary({ name: newServiceName.trim(), description: 'Standard service', rate: Number(newServiceRate) || 1000 });
                    setNewServiceName('');
                  }}
                >
                  Add service
                </Button>
              </div>
            </div>
          )}

          {currentTab === 'terms' && (
            <Textarea
              label="Content (Tip: Wrap text in **double asterisks** to make it bold)"
              defaultValue="50% deposit upon signature, 50% on final delivery. Net 14."
            />
          )}

          {currentTab === 'numbering' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ ...typography.mono, padding: 12, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)' }}>
                Preview: P-2026-K3M7XQ
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button size="sm" variant={propNumberMode === 'default' ? 'primary' : 'secondary'} onClick={() => setPropNumberMode('default')}>
                  MonoDesk&apos;s default
                </Button>
                <Button size="sm" variant={propNumberMode === 'custom' ? 'primary' : 'secondary'} onClick={() => setPropNumberMode('custom')}>
                  Choose my own
                </Button>
              </div>
            </div>
          )}

          <div>
            <Button size="sm" onClick={() => addToast('Proposal settings saved', 'success')}>
              Save
            </Button>
          </div>
        </Card>
      );
    }

    // 12. INVOICES SETTINGS
    if (path.includes('/settings/invoices')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Invoices</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
            <span style={{ ...typography.bodyMedium }}>{branding.workspaceName}</span>
            <Button size="sm" variant="secondary" onClick={() => navigate('/settings/business')}>
              Manage branding
            </Button>
          </div>
          <Input label="Billing email" defaultValue={userEmail} />
          <Textarea label="Default terms" defaultValue="Payment due within 14 days." />
          <div style={{ ...typography.monoSmall, padding: 10, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)' }}>
            Preview: INV-2026-K3M7
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" variant={invNumberMode === 'default' ? 'primary' : 'secondary'} onClick={() => setInvNumberMode('default')}>
              MonoDesk&apos;s default
            </Button>
            <Button size="sm" variant={invNumberMode === 'custom' ? 'primary' : 'secondary'} onClick={() => setInvNumberMode('custom')}>
              Choose my own
            </Button>
          </div>
          <div>
            <Button size="sm" onClick={() => addToast('Invoice settings saved', 'success')}>
              Save
            </Button>
          </div>
        </Card>
      );
    }

    // 13. CALENDAR SETTINGS
    if (path.includes('/settings/calendar')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Calendar settings</h2>
          <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
            Your calendar in Planner (Read-only)
          </p>
          {['Google Calendar', 'Outlook / Microsoft 365', 'iCloud Calendar'].map((cal) => (
            <div key={cal} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
              <span style={{ ...typography.bodyMedium }}>{cal}</span>
              <Button size="sm" variant="secondary" onClick={() => addToast(`${cal} connected`, 'success')}>
                Connect
              </Button>
            </div>
          ))}
        </Card>
      );
    }

    // 14. TIME TRACKING SETTINGS
    if (path.includes('/settings/time-tracking')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Time tracking</h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
            <div>
              <div style={{ ...typography.bodyMedium }}>Show the timer in the browser tab</div>
              <div style={{ ...typography.captionSmall }}>
                While a timer runs, the tab title shows the time and the task, so you can see it from other tabs.
              </div>
            </div>
            <ToggleSwitch
              checked={showTimerInTab}
              onChange={() => setShowTimerInTab(!showTimerInTab)}
              label="Show timer in browser tab"
            />
          </div>
        </Card>
      );
    }

    // 15. DATA & IMPORT
    if (path.includes('/settings/data')) {
      const entities = ['Clients', 'Leads', 'Projects', 'Tasks', 'Time entries'] as const;
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 style={{ ...typography.h3, margin: 0 }}>Data &amp; import</h2>
            <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
              Bring your existing work into MonoDesk
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {entities.map((ent) => (
              <Button
                key={ent}
                size="sm"
                variant={importEntity === ent ? 'primary' : 'secondary'}
                onClick={() => setImportEntity(ent)}
              >
                {ent}
              </Button>
            ))}
          </div>
          <div style={{ padding: 28, borderRadius: radius.lg, border: '1.5px dashed var(--gray6)', textAlign: 'center' }}>
            <div style={{ ...typography.bodyMedium }}>Drop your {importEntity} export here or click to browse</div>
            <div style={{ ...typography.captionSmall, marginTop: 4 }}>CSV, TSV or Excel · Up to 3 MB and 10,000 rows</div>
          </div>
          <div>
            <Button
              size="sm"
              variant="secondary"
              leadingIcon="Download"
              onClick={() => addToast(`Downloaded ${importEntity} CSV template`, 'success')}
            >
              Download optional column headers
            </Button>
          </div>
        </Card>
      );
    }

    // 16. MCP SERVER
    if (path.includes('/settings/mcp')) {
      const cmdMap = {
        'Claude Code': 'claude mcp add --transport http MonoDesk https://api.monodesk.com/api/mcp',
        Claude: 'Add custom connector: https://api.monodesk.com/api/mcp',
        Cursor: 'npx mcp-remote https://api.monodesk.com/api/mcp',
        ChatGPT: 'Connect MCP URL: https://api.monodesk.com/api/mcp',
        Other: 'https://api.monodesk.com/api/mcp',
      };
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ ...typography.h3, margin: 0 }}>MCP Server</h2>
              <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: '4px 0 0' }}>
                Connect Claude, Cursor, ChatGPT and other AI tools to MonoDesk
              </p>
            </div>
            <Badge tone="neutral">Not connected yet</Badge>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
            <span style={{ ...typography.monoSmall }}>https://api.monodesk.com/api/mcp</span>
            <Button
              size="sm"
              variant="secondary"
              leadingIcon="Copy"
              onClick={() => {
                navigator.clipboard?.writeText('https://api.monodesk.com/api/mcp');
                addToast('Server URL copied', 'success');
              }}
            >
              Copy server URL
            </Button>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['Claude Code', 'Claude', 'Cursor', 'ChatGPT', 'Other'] as const).map((tool) => (
              <Button
                key={tool}
                size="sm"
                variant={mcpTool === tool ? 'primary' : 'secondary'}
                onClick={() => setMcpTool(tool)}
              >
                {tool}
              </Button>
            ))}
          </div>

          <div style={{ padding: 12, borderRadius: radius.xs, backgroundColor: 'var(--surface-tint)', ...typography.monoSmall }}>
            {cmdMap[mcpTool]}
          </div>

          <div>
            <div style={{ ...typography.labelSmall, marginBottom: 8 }}>What it can do</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['Clients (read only)', 'Projects', 'Search and help (read only)', 'Tasks', 'Team (read only)', 'Files', 'mcp'].map((cap) => (
                <Badge key={cap} tone="neutral">{cap}</Badge>
              ))}
            </div>
          </div>
        </Card>
      );
    }

    // 17. INTEGRATIONS & INTEGRATIONS-EMAIL
    if (path.includes('/settings/integrations-email')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Button size="sm" variant="ghost" leadingIcon="ArrowLeft" onClick={() => navigate('/settings/integrations')} style={{ width: 'fit-content' }}>
            Integrations
          </Button>
          <h2 style={{ ...typography.h3, margin: 0 }}>Email</h2>
          <p style={{ ...typography.bodySmall, color: 'var(--type-60)', margin: 0 }}>
            Your personal co-worker address for forwarding emails. Forward an email to your co-worker and it will add or update cards for you.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
            <span style={{ ...typography.bodyMedium }}>Email your MonoDesk co-worker</span>
            <ToggleSwitch
              checked={emailCoworkerEnabled}
              onChange={() => setEmailCoworkerEnabled(!emailCoworkerEnabled)}
              label="Email your MonoDesk co-worker"
            />
          </div>
        </Card>
      );
    }

    if (path.includes('/settings/integrations')) {
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Integrations</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <Card subtle hoverable onClick={() => navigate('/settings/mcp')} style={{ cursor: 'pointer' }}>
              <div style={{ ...typography.h4 }}>AI tools</div>
              <p style={{ ...typography.caption, marginTop: 4 }}>Connect Claude, Cursor, ChatGPT and other AI tools.</p>
            </Card>
            <Card subtle hoverable onClick={() => navigate('/settings/integrations-email')} style={{ cursor: 'pointer' }}>
              <div style={{ ...typography.h4 }}>Email</div>
              <p style={{ ...typography.caption, marginTop: 4 }}>Forward an email to your co-worker to update cards.</p>
            </Card>
            <Card subtle>
              <div style={{ ...typography.h4 }}>Zapier</div>
              <p style={{ ...typography.caption, marginTop: 4 }}>Connect MonoDesk to thousands of apps.</p>
            </Card>
            <Card subtle>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ ...typography.h4 }}>Accounting</span>
                <Badge tone="neutral">SOON</Badge>
              </div>
              <p style={{ ...typography.caption, marginTop: 4 }}>Send invoices to Xero, FreshBooks and friends.</p>
            </Card>
          </div>
        </Card>
      );
    }

    // 18. TUTORIALS
    if (path.includes('/settings/tutorials')) {
      const vids = [
        'Getting started with MonoDesk', 'Winning work with Leads', 'AI Research Reports',
        'Meeting Agendas & Recaps', 'Proposal Looks & E-sign', 'Kanban & Project Files',
        'Weekly Planner', 'Time Tracking Grid', '20 Invoice Templates',
        'Client Portals', 'One-click Client Updates', 'Co-worker AI',
        'MCP Server Setup', 'Workspace Branding', 'Keyboard Shortcuts',
      ];
      return (
        <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...typography.h3, margin: 0 }}>Tutorials (15)</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {vids.map((v, i) => (
              <Card key={v} subtle padding={14}>
                <Badge tone="neutral">#{i + 1}</Badge>
                <div style={{ ...typography.bodySmall, fontWeight: 600, marginTop: 8 }}>{v}</div>
              </Card>
            ))}
          </div>
        </Card>
      );
    }

    // 19. SUPPORT
    return (
      <Card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ ...typography.h3, margin: 0 }}>Support</h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: radius.lg, backgroundColor: 'var(--surface-tint)' }}>
          <span style={{ ...typography.monoSmall }}>support@monodesk.com</span>
          <Button
            size="sm"
            variant="secondary"
            leadingIcon="Copy"
            onClick={() => {
              navigator.clipboard?.writeText('support@monodesk.com');
              addToast('Support email copied', 'success');
            }}
          >
            Copy
          </Button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button size="sm" variant="secondary" onClick={() => addToast('Data export request queued (emailed within 30 days)', 'success')}>
            Request a copy of your data
          </Button>
        </div>
        <div style={{ paddingTop: 12, borderTop: '1px solid var(--hairline)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ ...typography.labelSmall, color: 'var(--red)' }}>Delete Account</div>
          <Input
            value={deleteEmailConfirm}
            onChange={(e) => setDeleteEmailConfirm(e.target.value)}
            placeholder={`Type ${userEmail} to confirm`}
          />
          <div>
            <Button
              size="sm"
              variant="destructive"
              disabled={deleteEmailConfirm !== userEmail}
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Delete my Account
            </Button>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Promo Banner */}
      {!promoHidden && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            padding: '10px 14px',
            borderRadius: radius.lg,
            backgroundColor: 'var(--surface-white)',
          }}
        >
          <span style={{ ...typography.bodySmall }}>
            MonoDesk was free all of 2026. Thank you! Plans start 12 January: choose now and pay nothing until then.
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" variant="ghost" onClick={() => setPromoHidden(true)}>
              Hide for now
            </Button>
            <Button size="sm" onClick={() => navigate('/settings/plans')}>
              Choose a plan
            </Button>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button variant="secondary" size="sm" leadingIcon="ArrowLeft" onClick={() => navigate('/dashboard')}>
            Go to dashboard
          </Button>
          <h1 style={{ ...typography.h2, margin: 0 }}>Settings</h1>
        </div>
        <Button variant="ghost" size="sm" leadingIcon="X" onClick={() => navigate('/today')}>
          Close settings
        </Button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(210px, 240px) 1fr', gap: 20, alignItems: 'start' }}>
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
          <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: 8 }}>
            <Button
              size="sm"
              variant="ghost"
              fullWidth
              onClick={() => {
                logout();
                navigate('/login');
              }}
              style={{ justifyContent: 'flex-start', color: 'var(--red)' }}
            >
              Log Out
            </Button>
          </div>
        </Card>

        <div>{renderContent()}</div>
      </div>
    </div>
  );
};

const colorCardStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: 10,
  borderRadius: 10,
  backgroundColor: 'var(--surface-tint)',
  cursor: 'pointer',
};
