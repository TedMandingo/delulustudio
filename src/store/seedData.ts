import type {
  ActivityEvent,
  AgentMessage,
  Client,
  ClientPortal,
  ClientUpdate,
  DiscoveryData,
  FeatureFlags,
  Invoice,
  Lead,
  Meeting,
  Project,
  Proposal,
  ResearchReport,
  Task,
  TimeEntry,
  WorkspaceBranding,
} from '../types/monodesk';

export const initialBranding: WorkspaceBranding = {
  workspaceName: 'Delulu Studio',
  primaryFont: 'Geist',
  headingFont: 'Geist',
  brandColor: '#1C64F5',
  accentColor: '#D1FF6E',
  logoText: 'Delulu Studio',
};

export const initialFeatures: FeatureFlags = {
  leads: true,
  proposals: true,
  research: true,
  meetings: true,
  discover: true,
  coworker: true,
};

export const initialClients: Client[] = [
  {
    id: 'c1',
    name: 'Kova Roasters',
    website: 'kovaroasters.com',
    industry: 'Specialty Coffee',
    contactName: 'Maya Lin',
    contactEmail: 'maya@kovaroasters.com',
    avatarColor: '#F14E13',
    addedAt: '2026-09-14',
    archived: false,
    preferences: 'Prefers async Loom walkthroughs on Thursdays. Packaging assets in CMYK + Pantone.',
  },
  {
    id: 'c2',
    name: 'Sable & Co',
    website: 'sableandco.studio',
    industry: 'Architecture & Interiors',
    contactName: 'Julian Vance',
    contactEmail: 'julian@sableandco.studio',
    avatarColor: '#1C64F5',
    addedAt: '2026-10-03',
    archived: false,
    preferences: 'Minimalist Swiss typography, prefers PDF decks before live calls.',
  },
  {
    id: 'c3',
    name: 'Nori Health',
    website: 'norihealth.io',
    industry: 'Digital Health',
    contactName: 'Elena Rostova',
    contactEmail: 'elena@norihealth.io',
    avatarColor: '#026232',
    addedAt: '2026-11-11',
    archived: false,
    preferences: 'Weekly Tuesday 10am sync. Strict WCAG AA contrast requirements.',
  },
  {
    id: 'c4',
    name: 'Vesper Audio',
    website: 'vesperaudio.fm',
    industry: 'Consumer Hardware',
    contactName: 'Marcus Chen',
    contactEmail: 'marcus@vesperaudio.fm',
    avatarColor: '#8B2BB3',
    addedAt: '2026-11-28',
    archived: false,
    preferences: 'Dark-mode first product visuals, 3D renders exported at 4K.',
  },
];

export const initialLeads: Lead[] = [
  {
    id: 'l1',
    name: 'Taro Botanicals',
    company: 'Taro Botanicals Ltd',
    email: 'hello@tarobotanicals.com',
    value: 14500,
    stage: 'Qualified',
    source: 'Referral',
    updatedAt: '2h ago',
    archived: false,
  },
  {
    id: 'l2',
    name: 'Forma Ceramics',
    company: 'Forma Studio',
    email: 'claire@formaceramics.co',
    value: 8200,
    stage: 'Proposal Sent',
    source: 'Inbound',
    updatedAt: 'Yesterday',
    archived: false,
  },
  {
    id: 'l3',
    name: 'Aether Cycles',
    company: 'Aether Mobility',
    email: 'ops@aethercycles.com',
    value: 24000,
    stage: 'Negotiating',
    source: 'LinkedIn',
    updatedAt: '3d ago',
    archived: false,
  },
  {
    id: 'l4',
    name: 'Looma Press',
    company: 'Looma Publishing',
    email: 'ed@loomapress.org',
    value: 6500,
    stage: 'New',
    source: 'Website',
    updatedAt: 'Just now',
    archived: false,
  },
];

export const initialProjects: Project[] = [
  {
    id: 'p1',
    clientId: 'c1',
    name: 'Autumn Packaging Refresh',
    status: 'Active',
    statusColor: '#1C64F5',
    dueDate: '2026-12-18',
    budget: 12000,
    archived: false,
    files: [
      { id: 'f1', name: 'Kova-Bag-Dieline-v3.pdf', size: '4.2 MB', uploadedAt: '2026-12-05' },
      { id: 'f2', name: 'Pantone-Swatches-2026.ase', size: '310 KB', uploadedAt: '2026-12-02' },
    ],
  },
  {
    id: 'p2',
    clientId: 'c2',
    name: 'Editorial Portfolio Site',
    status: 'In Review',
    statusColor: '#FCA611',
    dueDate: '2026-12-14',
    budget: 18500,
    archived: false,
    files: [
      { id: 'f3', name: 'Sable-Grid-System.fig', size: '18.4 MB', uploadedAt: '2026-12-06' },
    ],
  },
  {
    id: 'p3',
    clientId: 'c3',
    name: 'iOS Onboarding & Design System',
    status: 'Active',
    statusColor: '#00DE48',
    dueDate: '2026-12-29',
    budget: 26000,
    archived: false,
    files: [
      { id: 'f4', name: 'Nori-Tokens-Spec.json', size: '84 KB', uploadedAt: '2026-12-07' },
    ],
  },
  {
    id: 'p4',
    clientId: 'c4',
    name: 'Launch Microsite & 3D Stills',
    status: 'On Hold',
    statusColor: '#D972FF',
    dueDate: '2027-01-15',
    budget: 15000,
    archived: false,
    files: [],
  },
];

export const initialTasks: Task[] = [
  {
    id: 't1',
    projectId: 'p1',
    title: 'Finalize 250g pouch typography & roast badges',
    status: 'In Progress',
    assignee: 'You',
    dueDate: 'Today',
    labels: ['Packaging', 'Print'],
    trackedMinutes: 195,
    plannedDay: 'Tue',
    scheduledTime: '09:30',
    isTodayFocus: true,
  },
  {
    id: 't2',
    projectId: 'p2',
    title: 'QA responsive case study grid on 390px',
    status: 'Review',
    assignee: 'You',
    dueDate: 'Today',
    labels: ['Web', 'QA'],
    trackedMinutes: 120,
    plannedDay: 'Tue',
    scheduledTime: '13:00',
  },
  {
    id: 't3',
    projectId: 'p3',
    title: 'Build accessible intake stepper tokens',
    status: 'In Progress',
    assignee: 'Sam K.',
    dueDate: 'Tomorrow',
    labels: ['Design System'],
    trackedMinutes: 72,
    plannedDay: 'Wed',
    scheduledTime: '10:30',
  },
  {
    id: 't4',
    projectId: 'p1',
    title: 'Export print-ready CMYK press proof',
    status: 'Todo',
    assignee: 'You',
    dueDate: 'Dec 11',
    labels: ['Print'],
    trackedMinutes: 0,
    plannedDay: 'Thu',
    scheduledTime: '15:00',
  },
  {
    id: 't5',
    projectId: 'p2',
    title: 'Record Loom walkthrough for Julian',
    status: 'Done',
    assignee: 'You',
    dueDate: 'Yesterday',
    labels: ['Client'],
    trackedMinutes: 45,
    plannedDay: 'Mon',
  },
  {
    id: 't6',
    projectId: 'p3',
    title: 'Audit contrast ratios in dark mode',
    status: 'Todo',
    assignee: 'You',
    dueDate: 'Dec 12',
    labels: ['A11y'],
    trackedMinutes: 30,
    plannedDay: 'Fri',
  },
];

export const initialTimeEntries: TimeEntry[] = [
  { id: 'te1', taskId: 't5', projectId: 'p2', day: 'Mon', minutes: 45, note: 'Walkthrough recording' },
  { id: 'te2', taskId: 't1', projectId: 'p1', day: 'Mon', minutes: 90, note: 'Roast badge exploration' },
  { id: 'te3', taskId: 't1', projectId: 'p1', day: 'Tue', minutes: 105, note: 'Back panel nutrition & origin copy' },
  { id: 'te4', taskId: 't2', projectId: 'p2', day: 'Tue', minutes: 120, note: 'Mobile breakpoint fixes' },
  { id: 'te5', taskId: 't3', projectId: 'p3', day: 'Wed', minutes: 72, note: 'Stepper component states' },
  { id: 'te6', taskId: 't6', projectId: 'p3', day: 'Fri', minutes: 30, note: 'Contrast check pass' },
];

export const initialProposals: Proposal[] = [
  {
    id: 'pr1',
    clientId: 'c1',
    title: 'Q1 Retail Merch & Sleeve System',
    number: 'PROP-2026-014',
    status: 'Opened',
    openedCount: 4,
    lastOpenedAt: 'Today, 11:20 AM',
    currency: 'USD',
    positioning: 'Elevating Kova Roasters into specialty grocery shelves with a modular sleeve system.',
    services: [
      { id: 'ps1', name: 'Sleeve Architecture & Die-lines', description: '3 SKU layouts + print specs', price: 4800 },
      { id: 'ps2', name: 'Retail POS Display Kit', description: 'Shelf talkers & counter cards', price: 2400 },
    ],
    terms: '50% upfront upon signature, 50% on final print-ready delivery. Net 14.',
    archived: false,
  },
  {
    id: 'pr2',
    clientId: 'c4',
    title: 'Vesper One Product Launch Film & Microsite',
    number: 'PROP-2026-015',
    status: 'Sent',
    openedCount: 1,
    lastOpenedAt: 'Yesterday',
    currency: 'USD',
    positioning: 'High-craft launch experience tailored for audiophiles and industrial design press.',
    services: [
      { id: 'ps3', name: 'Interactive Launch Microsite', description: 'WebGL scroll & audio preview', price: 11000 },
      { id: 'ps4', name: '3D Key Visual Stills (x8)', description: '4K studio lighting renders', price: 4000 },
    ],
    terms: '50% deposit, 25% staging review, 25% launch.',
    archived: false,
  },
];

export const initialInvoices: Invoice[] = [
  {
    id: 'inv1',
    clientId: 'c1',
    projectId: 'p1',
    number: 'INV-2026-089',
    templateId: 1,
    status: 'Paid',
    currency: 'USD',
    taxRate: 0,
    items: [
      { id: 'ii1', description: 'Autumn Packaging Refresh — 50% Deposit', qty: 1, rate: 6000 },
    ],
    paymentMethod: 'Bank Transfer',
    dueDate: '2026-11-30',
    recurring: false,
    archived: false,
  },
  {
    id: 'inv2',
    clientId: 'c2',
    projectId: 'p2',
    number: 'INV-2026-092',
    templateId: 4,
    status: 'Sent',
    currency: 'USD',
    taxRate: 8,
    items: [
      { id: 'ii2', description: 'Editorial Portfolio Site — Milestone 2', qty: 1, rate: 9250 },
    ],
    paymentMethod: 'Bank Transfer',
    dueDate: '2026-12-15',
    recurring: false,
    archived: false,
  },
  {
    id: 'inv3',
    clientId: 'c3',
    projectId: 'p3',
    number: 'INV-2026-094',
    templateId: 2,
    status: 'Draft',
    currency: 'USD',
    taxRate: 0,
    items: [
      { id: 'ii3', description: 'Design System Retainer — December', qty: 1, rate: 4500 },
    ],
    paymentMethod: 'PayPal',
    dueDate: '2026-12-20',
    recurring: true,
    archived: false,
  },
];

export const initialMeetings: Meeting[] = [
  {
    id: 'm1',
    title: 'Kova Packaging Press Check',
    clientId: 'c1',
    date: '2026-12-08',
    time: '14:00',
    agenda: [
      'Confirm Pantone 1665 C vs matte laminate finish',
      'Review barcode placement on 250g gusset',
      'Sign off on Q1 merch proposal timeline',
    ],
    notes: 'Maya confirmed matte soft-touch film is preferred. Printer needs final PDF by Friday noon.',
    recap: 'Approved matte finish; final press PDF due Dec 11.',
    archived: false,
  },
  {
    id: 'm2',
    title: 'Nori Design System Sync',
    clientId: 'c3',
    date: '2026-12-09',
    time: '10:00',
    agenda: [
      'Walk through accessible stepper tokens',
      'Review dark mode surface contrast audit',
    ],
    notes: '',
    recap: '',
    archived: false,
  },
];

export const initialResearch: ResearchReport[] = [
  {
    id: 'r1',
    businessName: 'Taro Botanicals',
    url: 'https://tarobotanicals.com',
    createdAt: '2026-12-06',
    brandSummary:
      'Small-batch adaptogenic skincare brand with earthy editorial photography, muted sage palette, and apothecary-inspired packaging.',
    marketSummary:
      'Positioned in the $38–$74 clean-beauty tier. Strong DTC repeat rate; opportunity to sharpen shelf differentiation for retail expansion.',
    competitors: ['Aesop', 'Youth To The People', 'Fable & Mane', 'Osea Malibu'],
    archived: false,
  },
];

export const initialUpdates: ClientUpdate[] = [
  {
    id: 'u1',
    projectId: 'p2',
    clientId: 'c2',
    template: 'status',
    subject: 'Sable & Co — Weekly Progress & Mobile QA',
    body: 'Hi Julian, we wrapped the desktop case study grid and recorded a short Loom walkthrough. Today we are completing the 390px mobile QA pass ahead of Friday review.',
    sentAt: '2026-12-07',
  },
];

export const initialPortals: ClientPortal[] = [
  {
    id: 'cp1',
    clientId: 'c1',
    projectId: 'p1',
    slug: 'kova-roasters',
    welcomeNote: 'Welcome Maya — here are your latest packaging proofs, milestones, and feedback threads.',
    milestones: [
      { id: 'pm1', title: 'Concept & Typography Direction', status: 'Approved' },
      { id: 'pm2', title: '250g & 1kg Dieline Proofs', status: 'Pending' },
      { id: 'pm3', title: 'Press-Ready CMYK Handoff', status: 'Pending' },
    ],
    feedback: [
      {
        id: 'pf1',
        author: 'Maya Lin',
        text: 'Love the updated origin badge spacing on the front panel!',
        createdAt: 'Yesterday, 4:15 PM',
      },
    ],
  },
  {
    id: 'cp2',
    clientId: 'c2',
    projectId: 'p2',
    slug: 'sable-and-co',
    welcomeNote: 'Welcome Julian — review staging builds and approve milestones below.',
    milestones: [
      { id: 'pm4', title: 'Editorial Grid & Type Scale', status: 'Approved' },
      { id: 'pm5', title: 'Staging Site QA', status: 'Pending' },
    ],
    feedback: [],
  },
];

export const initialDiscovery: DiscoveryData = {
  positioning: 'Independent brand & digital product studio crafting calm, high-converting systems for modern consumer and health brands.',
  services: ['Brand Identity', 'Packaging Systems', 'Web Design & Build', 'Design Systems'],
  idealClients: 'Seed to Series B consumer brands, specialty food & beverage, and digital health startups.',
  exclusions: 'Crypto/web3, dropshipping stores, and rush 48-hour turnarounds.',
  experienceYears: '7+ years',
  meetingHost: 'Google Meet (cal.monodesk.com/delulu)',
  completed: true,
};

export const initialAgentMessages: AgentMessage[] = [
  {
    id: 'am1',
    role: 'assistant',
    content:
      "Morning! I've checked your active projects and today's schedule. You have 2 tasks due today (Kova pouch typography and Sable mobile QA) and 1 proposal (Q1 Retail Merch) opened 4 times by Maya. Want me to draft a follow-up or log your morning hours?",
    toolCalls: [
      { id: 'tc1', name: 'list_today_tasks', label: "Listed today's tasks", resultCount: 2 },
      { id: 'tc2', name: 'check_proposals', label: 'Checked proposal opens', resultCount: 1 },
    ],
    createdAt: '09:00',
  },
];

export const initialActivity: ActivityEvent[] = [
  { id: 'a1', text: 'Maya Lin opened proposal PROP-2026-014 (4th view)', timeAgo: '28m ago', route: '/proposals' },
  { id: 'a2', text: 'New lead Looma Press ($6,500) captured via website', timeAgo: '1h ago', route: '/leads' },
  { id: 'a3', text: 'Invoice INV-2026-089 marked Paid ($6,000)', timeAgo: 'Yesterday', route: '/invoices' },
];
