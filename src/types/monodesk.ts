export type ThemeMode = 'light' | 'dark';
export type PlanTier = 'Free' | 'Core' | 'Pro';

export interface FeatureFlags {
  today: boolean;
  leads: boolean;
  research: boolean;
  meetings: boolean;
  discover: boolean;
  proposals: boolean;
  recentProjects: boolean;
  planner: boolean;
  timeTracking: boolean;
  invoices: boolean;
  coworker: boolean;
  clientPortals: boolean;
  clientUpdates: boolean;
  sidebarSearch: boolean;
  sidebarNotifications: boolean;
  sidebarCounts: boolean;
  sidebarCustomise: boolean;
}

export interface WorkspaceBranding {
  workspaceName: string;
  website?: string;
  primaryFont: string;
  headingFont: string;
  brandColor: string;
  accentColor: string;
  backgroundColor?: string;
  logoText: string;
}

export interface Client {
  id: string;
  name: string;
  website: string;
  industry: string;
  location?: string;
  description?: string;
  contactName: string;
  contactEmail: string;
  avatarColor: string;
  addedAt: string;
  archived: boolean;
  preferences: string;
  socials?: string[];
  brandTagline?: string;
  brandMission?: string;
  brandAudience?: string;
  brandColors?: string[];
  brandHeadingsFont?: string;
  brandBodyFont?: string;
  brandHeadingsSpecimen?: string;
  brandBodySpecimen?: string;
  brandTypographyNotes?: string;
  brandMarks?: { mark?: string; primary?: string; secondary?: string };
  brandAssets?: string[];
  brandDos?: string[];
  brandDonts?: string[];
  brandTone?: string;
  brandPersonality?: [number, number, number, number, number];
}

export type LeadStage = 'New' | 'Contacted' | 'Qualified' | 'Proposal sent' | 'Won' | 'Lost' | string;

export interface LeadColumn {
  id: string;
  title: string;
  color: string;
  fixed?: boolean;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  role?: string;
  email: string;
  phone?: string;
  website?: string;
  value: number;
  stage: LeadStage;
  source: string;
  updatedAt: string;
  addedAt?: string;
  notes?: string;
  sizing?: { hours: number; days: number; months: number };
  proposalId?: string;
  researchId?: string;
  activityLog?: { id: string; text: string; date: string }[];
  archived: boolean;
}

export type ProjectStatus = 'Active' | 'Paused' | 'Done' | 'In Review' | 'On Hold' | 'Completed';

export interface ProjectFile {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  projectType?: string;
  status: ProjectStatus;
  statusColor: string;
  dueDate: string;
  showDueReminder?: boolean;
  budget: number;
  billingType?: 'Fixed Price' | 'Hourly' | 'Retainer' | 'No Budget';
  overview?: string;
  milestones?: string[];
  updatedAt?: string;
  archived: boolean;
  files: ProjectFile[];
}

export type TaskStatus = 'To Do' | 'Doing' | 'Done' | 'Todo' | 'In Progress' | 'Review';
export type WeekDay = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface TaskSubtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export type TimeOfDaySlot = 'All day' | 'Morning' | 'Afternoon' | 'Evening';

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  milestone?: string;
  status: TaskStatus;
  assignee: string;
  dueDate: string;
  labels: string[];
  trackedMinutes: number;
  estimatedMinutes?: number;
  subtasks?: TaskSubtask[];
  comments?: TaskComment[];
  plannedDay?: WeekDay;
  plannedSlot?: TimeOfDaySlot;
  scheduledTime?: string;
  isTodayFocus?: boolean;
}

export interface TimeEntry {
  id: string;
  taskId: string;
  projectId: string;
  day: WeekDay;
  minutes: number;
  note: string;
}

export type ProposalStatus =
  | 'Pending'
  | 'Draft'
  | 'Sent'
  | 'Opened'
  | 'Signed'
  | 'Accepted'
  | 'Declined';

export interface ProposalServiceItem {
  id: string;
  name: string;
  description: string;
  price: number;
  days?: number;
}

export interface ProposalBlockItem {
  id: string;
  title: string;
  subtitle?: string;
  url?: string;
  imageUrl?: string;
  percent?: number;
  due?: string;
}

export interface ProposalBlock {
  id: string;
  type:
    | 'title'
    | 'text'
    | 'key_dates'
    | 'callout'
    | 'pricing'
    | 'scope'
    | 'payment_schedule'
    | 'case_studies'
    | 'contact_details'
    | 'accept_sign'
    | 'media';
  label?: string;
  heading?: string;
  subtitle?: string;
  text?: string;
  size?: 'Small' | 'Regular' | 'Large' | 'Extra large';
  align?: 'Left' | 'Center' | 'Right';
  tone?: 'Neutral' | 'Accent' | 'Muted';
  imageUrl?: string;
  showClientName?: boolean;
  showDates?: boolean;
  showIncluded?: boolean;
  showNotIncluded?: boolean;
  showLogo?: boolean;
  pricingDisplay?: 'Every line item' | 'Summary';
  items?: ProposalBlockItem[];
}

export interface ProposalPage {
  id: string;
  title: string;
  type: 'cover' | 'overview' | 'pricing' | 'why_us' | 'case_studies' | 'terms' | 'next_steps' | 'custom';
  layout: string;
  hiddenFromClient?: boolean;
  blocks: ProposalBlock[];
}

export interface ProposalDesignConfig {
  showAs: 'Document' | 'Web page';
  colourSource: 'brand' | 'look';
  accentColor: string;
  pageColor: string;
  textColor: string;
  headingFont: string;
  bodyFont: string;
  textSize: 'Small' | 'Regular' | 'Large' | 'Extra large';
  spacing: 'Compact' | 'Regular' | 'Airy';
  corners: 'Square' | 'Soft' | 'Round';
}

export interface Proposal {
  id: string;
  clientId: string;
  title: string;
  number: string;
  status: ProposalStatus;
  openedCount: number;
  lastOpenedAt?: string;
  currency: string;
  positioning: string;
  services: ProposalServiceItem[];
  terms: string;
  signedBy?: string;
  signedAt?: string;
  signedEmail?: string;
  archived: boolean;
  look?: string;
  sourceType?: 'look' | 'pdf' | 'figma' | 'blank';
  sourceUrl?: string;
  createdAt?: string;
  validUntil?: string;
  contactName?: string;
  contactEmail?: string;
  briefNotes?: string;
  shareToken?: string;
  scopeIncluded?: string[];
  scopeNotIncluded?: string[];
  pricesVisible?: boolean;
  packagesEnabled?: boolean;
  taxSystem?: string;
  taxRate?: number;
  estimateInDays?: boolean;
  design?: ProposalDesignConfig;
  pages?: ProposalPage[];
}

export interface ProposalTemplate {
  id: string;
  title: string;
  look: string;
  positioning: string;
  services: ProposalServiceItem[];
  terms: string;
  createdAt: string;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid';

export interface InvoiceLineItem {
  id: string;
  description: string;
  details?: string;
  qty: number;
  rate: number;
}

export interface InvoicePaymentRecord {
  id: string;
  amount: number;
  date: string;
  note?: string;
}

export interface Invoice {
  id: string;
  clientId: string;
  projectId?: string;
  title?: string;
  number: string;
  templateId: number;
  status: InvoiceStatus;
  currency: string;
  taxRate: number;
  items: InvoiceLineItem[];
  paymentMethod: 'Bank Transfer' | 'PayPal';
  issuedDate?: string;
  dueDate: string;
  recurring: boolean;
  archived: boolean;
  fromEmail?: string;
  fromPhone?: string;
  fromAddress?: string;
  billToName?: string;
  billToCompany?: string;
  billToEmail?: string;
  billToAddress?: string;
  discountEnabled?: boolean;
  discountRate?: number;
  taxEnabled?: boolean;
  partPaymentEnabled?: boolean;
  partPaymentPercent?: number;
  paymentsReceived?: InvoicePaymentRecord[];
  bankTransferEnabled?: boolean;
  bankDetails?: string;
  paypalEnabled?: boolean;
  paypalEmail?: string;
  notes?: string;
  terms?: string;
  accentColor?: string;
}

export interface Meeting {
  id: string;
  title: string;
  clientId: string;
  projectId?: string;
  status?: 'Ready' | 'Needs Agenda' | 'Completed';
  date: string;
  time: string;
  agenda: string[];
  notes: string;
  recap: string;
  archived: boolean;
}

export type ResearchStatus =
  | 'Finding links'
  | 'Confirm links'
  | 'Researching'
  | 'Ready'
  | 'Needs attention';

export interface ResearchReport {
  id: string;
  businessName: string;
  url: string;
  links?: string[];
  focus?: string;
  status: ResearchStatus;
  usedInMeetings?: string;
  createdAt: string;
  brandSummary: string;
  marketSummary: string;
  competitors: string[];
  palette?: { name: string; hex: string }[];
  offerings?: { name: string; price: string; idealFor: string }[];
  kpis?: { label: string; value: string }[];
  swot?: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  sources?: string[];
  archived: boolean;
}

export type UpdateTemplateType = 'kickoff' | 'status' | 'milestone' | 'nudge' | 'freeform';

export interface ClientUpdate {
  id: string;
  projectId: string;
  clientId: string;
  template: UpdateTemplateType;
  subject: string;
  body: string;
  sentAt: string;
}

export interface PortalMilestone {
  id: string;
  title: string;
  status: 'Pending' | 'Approved' | 'Changes Requested';
}

export interface PortalFeedback {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface PortalDeliverable {
  id: string;
  name: string;
  dueDate?: string;
  url?: string;
  requiresApproval: boolean;
  status: 'Pending' | 'Approved' | 'Changes Requested';
  comment?: string;
}

export interface PortalRequest {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  status: 'Pending' | 'Submitted';
  response?: string;
}

export interface PortalLayoutSection {
  id: 'milestones' | 'scope' | 'deliverables' | 'requests' | 'files';
  label: string;
  visible: boolean;
}

export interface ClientPortal {
  id: string;
  clientId: string;
  projectId: string;
  slug: string;
  status: 'Live' | 'Not set up';
  updatedAt: string;
  welcomeNote: string;
  scopeIncluded: string[];
  scopeExcluded: string[];
  deliverables: PortalDeliverable[];
  requests: PortalRequest[];
  layoutSections: PortalLayoutSection[];
  milestones: PortalMilestone[];
  feedback: PortalFeedback[];
}

export interface DiscoveryData {
  positioning: string;
  services: string[];
  idealClients: string;
  exclusions: string;
  experienceYears: string;
  meetingHost: string;
  completed: boolean;
}

export interface AgentToolCall {
  id: string;
  name: string;
  label: string;
  resultCount: number;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: AgentToolCall[];
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  text: string;
  timeAgo: string;
  route: string;
}
