import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ActivityEvent,
  AgentMessage,
  Client,
  ClientPortal,
  ClientUpdate,
  DiscoveryData,
  FeatureFlags,
  Invoice,
  InvoiceStatus,
  Lead,
  LeadColumn,
  LeadStage,
  Meeting,
  PlanTier,
  Project,
  Proposal,
  ProposalStatus,
  ProposalTemplate,
  ResearchReport,
  Task,
  TaskStatus,
  ThemeMode,
  TimeEntry,
  TimeOfDaySlot,
  WeekDay,
  WorkspaceBranding,
} from '../types/monodesk';
import type { ToastItem } from '../components/ui/Toast';
import { buildDefaultProposalPages, createDesignFromLook } from '../data/proposalLooks';
import {
  initialActivity,
  initialAgentMessages,
  initialBranding,
  initialClients,
  initialDiscovery,
  initialFeatures,
  initialInvoices,
  initialLeads,
  initialMeetings,
  initialPortals,
  initialProjects,
  initialProposals,
  initialResearch,
  initialTasks,
  initialTimeEntries,
  initialUpdates,
} from './seedData';

interface AppState {
  // Auth & Shell
  isAuthenticated: boolean;
  userId: string;
  userName: string;
  preferredName: string;
  userEmail: string;
  coworkerAvatar: number;
  sidebarLogoMark: number;
  themeMode: ThemeMode;
  sidebarCompact: boolean;
  plan: PlanTier;
  features: FeatureFlags;
  branding: WorkspaceBranding;
  defaultCurrency: string;
  defaultTaxRate: number;
  country: string;
  taxSystem: string;
  onboardingComplete: boolean;
  showTimerInTab: boolean;
  emailCoworkerEnabled: boolean;
  autoAdvanceAgenda: boolean;
  projectTypes: string[];
  teamMembers: { id: string; name: string; email: string; role: 'Admin' | 'Editor' | 'Viewer' }[];
  itemLibrary: { id: string; name: string; description: string; rate: number }[];

  // Global Chrome
  commandPaletteOpen: boolean;
  shortcutsOpen: boolean;
  toasts: ToastItem[];
  runningTaskId: string | null;
  timerStartedAt: number | null;
  timerAccumulatedSeconds: number;

  // Domain Data
  clients: Client[];
  leads: Lead[];
  leadColumns: LeadColumn[];
  projects: Project[];
  projectTemplates: { id: string; name: string; projectType: string; tasks: string[] }[];
  tasks: Task[];
  timeEntries: TimeEntry[];
  proposals: Proposal[];
  proposalTemplates: ProposalTemplate[];
  lastUsedLook: string;
  invoices: Invoice[];
  meetings: Meeting[];
  researchReports: ResearchReport[];
  clientUpdates: ClientUpdate[];
  clientPortals: ClientPortal[];
  discovery: DiscoveryData;
  agentMessages: AgentMessage[];
  activity: ActivityEvent[];

  // Actions
  login: (email: string) => void;
  logout: () => void;
  toggleTheme: () => void;
  setSidebarCompact: (compact: boolean) => void;
  setPlan: (plan: PlanTier) => void;
  toggleFeature: (key: keyof FeatureFlags) => void;
  updateBranding: (patch: Partial<WorkspaceBranding>) => void;
  updateProfile: (patch: { userName?: string; preferredName?: string; coworkerAvatar?: number; sidebarLogoMark?: number }) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setOnboardingComplete: (complete: boolean) => void;
  setShowTimerInTab: (show: boolean) => void;
  setEmailCoworkerEnabled: (enabled: boolean) => void;
  setAutoAdvanceAgenda: (enabled: boolean) => void;
  setLocalisation: (patch: { country?: string; defaultCurrency?: string; taxSystem?: string; defaultTaxRate?: number }) => void;
  addProjectType: (name: string) => void;
  renameProjectType: (oldName: string, newName: string) => void;
  removeProjectType: (name: string) => void;
  inviteTeamMember: (name: string, email: string, role: 'Admin' | 'Editor' | 'Viewer') => void;
  updateMemberRole: (id: string, role: 'Admin' | 'Editor' | 'Viewer') => void;

  setCommandPaletteOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  addToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;

  // Timer
  startTimer: (taskId: string) => void;
  stopTimer: () => void;

  // Clients
  addClient: (client: Omit<Client, 'id' | 'addedAt' | 'archived'>) => Client;
  updateClient: (id: string, patch: Partial<Client>) => void;
  archiveClient: (id: string, archived?: boolean) => void;

  // Leads
  addLead: (lead: Omit<Lead, 'id' | 'updatedAt' | 'archived'>) => Lead;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  moveLeadStage: (id: string, stage: LeadStage) => void;
  archiveLead: (id: string, archived?: boolean) => void;
  addLeadColumn: (title: string, color: string, afterColumnTitle: string) => void;
  renameLeadColumn: (id: string, title: string) => void;
  convertLeadToClientAndProject: (leadId: string) => { clientId: string; projectId: string } | null;

  // Projects & Tasks
  addProject: (project: Omit<Project, 'id' | 'archived' | 'files'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  duplicateProject: (id: string) => Project | null;
  saveProjectAsTemplate: (id: string, name?: string) => void;
  archiveProject: (id: string, archived?: boolean) => void;
  addTask: (task: Omit<Task, 'id' | 'trackedMinutes'>) => void;
  updateTask: (taskId: string, patch: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  setTaskPlannedDay: (taskId: string, day: WeekDay, slot?: TimeOfDaySlot) => void;

  // Time Tracking
  upsertTimeEntry: (taskId: string, projectId: string, day: WeekDay, minutes: number) => void;

  // Proposals
  addProposal: (proposal: Omit<Proposal, 'id' | 'openedCount' | 'archived'>) => Proposal;
  updateProposal: (id: string, patch: Partial<Proposal>) => void;
  updateProposalStatus: (id: string, status: ProposalStatus) => void;
  duplicateProposal: (id: string) => Proposal | null;
  archiveProposal: (id: string, archived?: boolean) => void;
  convertProposalToProject: (id: string) => Project | null;
  saveProposalAsTemplate: (proposalId: string) => void;
  signProposal: (id: string, signedBy: string, signedEmail?: string) => void;
  setLastUsedLook: (look: string) => void;

  // Invoices
  addInvoice: (invoice: Omit<Invoice, 'id' | 'archived'>) => Invoice;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  archiveInvoice: (id: string, archived?: boolean) => void;
  setDefaultCurrency: (currency: string) => void;
  setDefaultTaxRate: (rate: number) => void;
  addToItemLibrary: (item: { name: string; description: string; rate: number }) => void;

  // Meetings
  addMeeting: (meeting: Omit<Meeting, 'id' | 'archived'>) => void;
  updateMeeting: (id: string, patch: Partial<Meeting>) => void;

  // Research
  addResearchReport: (businessName: string, url: string, links?: string[], focus?: string) => ResearchReport;
  updateResearchReport: (id: string, patch: Partial<ResearchReport>) => void;
  archiveResearchReport: (id: string, archived?: boolean) => void;

  // Client Updates
  addClientUpdate: (update: Omit<ClientUpdate, 'id' | 'sentAt'>) => void;

  // Client Portal
  createPortalForProject: (projectId: string) => ClientPortal | null;
  updatePortal: (portalId: string, patch: Partial<ClientPortal>) => void;
  addPortalDeliverable: (portalId: string, deliverable: { name: string; dueDate?: string; url?: string; requiresApproval: boolean; comment?: string }) => void;
  updatePortalDeliverableStatus: (portalId: string, deliverableId: string, status: 'Approved' | 'Changes Requested') => void;
  addPortalRequest: (portalId: string, request: { title: string; description?: string; dueDate?: string }) => void;
  submitPortalRequest: (portalId: string, requestId: string, response: string) => void;
  updatePortalMilestone: (portalId: string, milestoneId: string, status: 'Approved' | 'Changes Requested') => void;
  addPortalFeedback: (portalId: string, author: string, text: string) => void;

  // Discovery
  updateDiscovery: (patch: Partial<DiscoveryData>) => void;

  // Co-Worker
  sendAgentPrompt: (prompt: string) => void;
}

const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      isAuthenticated: true,
      userId: '5793747a-6e95-48e4-a52b-cb3a6e45ebd4',
      userName: 'Alex Mercer',
      preferredName: '',
      userEmail: 'alex@delulustudio.co',
      coworkerAvatar: 0,
      sidebarLogoMark: 0,
      themeMode: 'light',
      sidebarCompact: false,
      plan: 'Pro',
      features: initialFeatures,
      branding: initialBranding,
      defaultCurrency: 'USD',
      defaultTaxRate: 8,
      country: 'United States',
      taxSystem: 'No tax',
      onboardingComplete: true,
      showTimerInTab: true,
      emailCoworkerEnabled: false,
      autoAdvanceAgenda: true,
      projectTypes: ['Web & App', 'Video & Motion', 'Graphic Design', 'Marketing Campaign', 'Other'],
      teamMembers: [
        { id: 'tm1', name: 'Alex Mercer', email: 'alex@delulustudio.co', role: 'Admin' },
      ],
      itemLibrary: [
        { id: 'lib1', name: 'Brand Identity System', description: 'Logo suite, typography, color & guidelines', rate: 4800 },
        { id: 'lib2', name: 'Web Design & Build', description: 'Responsive marketing site in React/Framer', rate: 6500 },
        { id: 'lib3', name: 'Design Retainer (Monthly)', description: 'Ongoing product & creative direction', rate: 3200 },
      ],

      commandPaletteOpen: false,
      shortcutsOpen: false,
      toasts: [],
      runningTaskId: null,
      timerStartedAt: null,
      timerAccumulatedSeconds: 0,

      clients: initialClients,
      leads: initialLeads,
      leadColumns: [
        { id: 'col_new', title: 'New', color: '#1C64F5' },
        { id: 'col_contacted', title: 'Contacted', color: '#8B2BB3' },
        { id: 'col_qualified', title: 'Qualified', color: '#FCA611' },
        { id: 'col_proposal', title: 'Proposal sent', color: '#D972FF' },
        { id: 'col_won', title: 'Won', color: '#00DE48', fixed: true },
        { id: 'col_lost', title: 'Lost', color: '#FF4306', fixed: true },
      ],
      projects: initialProjects,
      projectTemplates: [],
      tasks: initialTasks,
      timeEntries: initialTimeEntries,
      proposals: initialProposals,
      proposalTemplates: [],
      lastUsedLook: 'Default',
      invoices: initialInvoices,
      meetings: initialMeetings,
      researchReports: initialResearch,
      clientUpdates: initialUpdates,
      clientPortals: initialPortals,
      discovery: initialDiscovery,
      agentMessages: initialAgentMessages,
      activity: initialActivity,

      login: (email) =>
        set({
          isAuthenticated: true,
          userEmail: email || 'alex@delulustudio.co',
          userName: email ? email.split('@')[0] : 'Alex Mercer',
        }),
      logout: () => set({ isAuthenticated: false }),
      toggleTheme: () =>
        set((s) => ({ themeMode: s.themeMode === 'light' ? 'dark' : 'light' })),
      setSidebarCompact: (compact) => set({ sidebarCompact: compact }),
      setPlan: (plan) => set({ plan }),
      toggleFeature: (key) =>
        set((s) => ({
          features: { ...s.features, [key]: !s.features[key] },
        })),
      updateBranding: (patch) =>
        set((s) => ({ branding: { ...s.branding, ...patch } })),
      updateProfile: (patch) => set((s) => ({ ...s, ...patch })),
      setThemeMode: (themeMode) => set({ themeMode }),
      setOnboardingComplete: (onboardingComplete) => {
        set({ onboardingComplete });
        get().addToast(`Onboarding marked ${onboardingComplete ? 'Complete' : 'Incomplete'}`);
      },
      setShowTimerInTab: (showTimerInTab) => set({ showTimerInTab }),
      setEmailCoworkerEnabled: (emailCoworkerEnabled) => set({ emailCoworkerEnabled }),
      setAutoAdvanceAgenda: (autoAdvanceAgenda) => set({ autoAdvanceAgenda }),
      setLocalisation: (patch) => set((s) => ({ ...s, ...patch })),
      addProjectType: (name) => {
        if (!name.trim()) return;
        set((s) => ({ projectTypes: [...s.projectTypes, name.trim()] }));
        get().addToast(`Added project type "${name.trim()}"`, 'success');
      },
      renameProjectType: (oldName, newName) => {
        if (!newName.trim()) return;
        set((s) => ({
          projectTypes: s.projectTypes.map((pt) => (pt === oldName ? newName.trim() : pt)),
        }));
        get().addToast(`Renamed "${oldName}" to "${newName.trim()}"`);
      },
      removeProjectType: (name) => {
        set((s) => ({ projectTypes: s.projectTypes.filter((pt) => pt !== name) }));
        get().addToast(`Removed "${name}"`);
      },
      inviteTeamMember: (name, email, role) => {
        set((s) => ({
          teamMembers: [...s.teamMembers, { id: uid('tm'), name, email, role }],
        }));
        get().addToast(`Invited ${name} (${role})`, 'success');
      },
      updateMemberRole: (id, role) => {
        set((s) => ({
          teamMembers: s.teamMembers.map((m) => (m.id === id ? { ...m, role } : m)),
        }));
      },

      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
      addToast: (message, tone = 'neutral') => {
        const id = uid('toast');
        set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 3600);
      },
      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      startTimer: (taskId) => {
        const state = get();
        if (state.runningTaskId && state.runningTaskId !== taskId) {
          state.stopTimer();
        }
        set({
          runningTaskId: taskId,
          timerStartedAt: Date.now(),
          timerAccumulatedSeconds: 0,
        });
        const task = get().tasks.find((t) => t.id === taskId);
        get().addToast(`Timer started: ${task?.title ?? 'Task'}`, 'success');
      },

      stopTimer: () => {
        const { runningTaskId, timerStartedAt, tasks } = get();
        if (!runningTaskId || !timerStartedAt) return;
        const elapsedMins = Math.max(1, Math.round((Date.now() - timerStartedAt) / 60000));
        const task = tasks.find((t) => t.id === runningTaskId);
        if (task) {
          get().upsertTimeEntry(task.id, task.projectId, 'Tue', elapsedMins);
        }
        set({
          runningTaskId: null,
          timerStartedAt: null,
          timerAccumulatedSeconds: 0,
        });
        get().addToast(`Logged ${elapsedMins}m to ${task?.title ?? 'task'}`, 'success');
      },

      addClient: (clientData) => {
        const newClient: Client = {
          ...clientData,
          id: uid('c'),
          addedAt: new Date().toISOString().slice(0, 10),
          archived: false,
        };
        set((s) => ({ clients: [newClient, ...s.clients] }));
        get().addToast(`Client "${newClient.name}" added`, 'success');
        return newClient;
      },

      updateClient: (id, patch) => {
        set((s) => ({
          clients: s.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }));
      },

      archiveClient: (id, archived = true) => {
        set((s) => ({
          clients: s.clients.map((c) => (c.id === id ? { ...c, archived } : c)),
        }));
        get().addToast(archived ? 'Client archived' : 'Client restored');
      },

      addLead: (leadData) => {
        const userName = get().userName;
        const lead: Lead = {
          ...leadData,
          id: uid('l'),
          updatedAt: 'Added just now',
          addedAt: new Date().toISOString().slice(0, 10),
          activityLog: [{ id: uid('la'), text: `${userName} added this lead`, date: 'Just now' }],
          archived: false,
        };
        set((s) => ({ leads: [lead, ...s.leads] }));
        get().addToast(`Lead "${lead.name}" added`, 'success');
        return lead;
      },

      updateLead: (id, patch) => {
        set((s) => ({
          leads: s.leads.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        }));
      },

      moveLeadStage: (id, stage) => {
        const userName = get().userName;
        set((s) => ({
          leads: s.leads.map((l) =>
            l.id === id
              ? {
                  ...l,
                  stage,
                  updatedAt: `Moved to ${stage} just now`,
                  activityLog: [
                    { id: uid('la'), text: `${userName} moved it to ${stage}`, date: 'Just now' },
                    ...(l.activityLog ?? []),
                  ],
                }
              : l
          ),
        }));
      },

      archiveLead: (id, archived = true) => {
        set((s) => ({
          leads: s.leads.map((l) => (l.id === id ? { ...l, archived } : l)),
        }));
        get().addToast(archived ? 'Lead archived' : 'Lead restored');
      },

      addLeadColumn: (title, color, afterColumnTitle) => {
        set((s) => {
          const newCol: LeadColumn = { id: uid('col'), title: title.trim(), color };
          const idx = s.leadColumns.findIndex((c) => c.title === afterColumnTitle);
          const next = [...s.leadColumns];
          next.splice(idx >= 0 ? idx + 1 : 0, 0, newCol);
          return { leadColumns: next };
        });
        get().addToast(`Added column "${title.trim()}"`, 'success');
      },

      renameLeadColumn: (id, title) => {
        if (!title.trim()) return;
        const col = get().leadColumns.find((c) => c.id === id);
        if (!col || col.fixed) return;
        const oldTitle = col.title;
        set((s) => ({
          leadColumns: s.leadColumns.map((c) => (c.id === id ? { ...c, title: title.trim() } : c)),
          leads: s.leads.map((l) => (l.stage === oldTitle ? { ...l, stage: title.trim() } : l)),
        }));
      },

      convertLeadToClientAndProject: (leadId) => {
        const lead = get().leads.find((l) => l.id === leadId);
        if (!lead) return null;
        const client = get().addClient({
          name: lead.company || lead.name,
          website: `${lead.name.toLowerCase().replace(/\s+/g, '')}.com`,
          industry: 'Creative Client',
          contactName: lead.name,
          contactEmail: lead.email,
          avatarColor: '#1C64F5',
          preferences: `Converted from lead (${lead.source}).`,
        });
        const project = get().addProject({
          clientId: client.id,
          name: `${lead.name} — Kickoff Engagement`,
          status: 'Active',
          statusColor: '#1C64F5',
          dueDate: '2027-01-30',
          budget: lead.value,
        });
        get().moveLeadStage(leadId, 'Won');
        get().addToast(`Converted "${lead.name}" to Client & Project`, 'success');
        return { clientId: client.id, projectId: project.id };
      },

      addProject: (projectData) => {
        const proj: Project = {
          ...projectData,
          id: uid('p'),
          archived: false,
          files: [],
        };
        set((s) => ({ projects: [proj, ...s.projects] }));
        return proj;
      },

      updateProject: (id, patch) => {
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : p
          ),
        }));
      },

      duplicateProject: (id) => {
        const orig = get().projects.find((p) => p.id === id);
        if (!orig) return null;
        const copy = get().addProject({
          clientId: orig.clientId,
          name: `${orig.name} (Copy)`,
          projectType: orig.projectType,
          status: orig.status,
          statusColor: orig.statusColor,
          dueDate: orig.dueDate,
          budget: orig.budget,
          billingType: orig.billingType,
          overview: orig.overview,
          milestones: orig.milestones ?? ['Brief', 'Concept', 'Design', 'Revisions', 'Handoff'],
        });
        get().addToast(`Duplicated "${orig.name}"`, 'success');
        return copy;
      },

      saveProjectAsTemplate: (id, name) => {
        const proj = get().projects.find((p) => p.id === id);
        if (!proj) return;
        const projTasks = get().tasks.filter((t) => t.projectId === id).map((t) => t.title);
        const tpl = {
          id: uid('ptp'),
          name: name?.trim() || `${proj.name} Template`,
          projectType: proj.projectType ?? 'Other',
          tasks: projTasks.length ? projTasks : ['Kickoff & Brief', 'Core Design', 'Final Handoff'],
        };
        set((s) => ({ projectTemplates: [tpl, ...s.projectTemplates] }));
        get().addToast(`Saved "${tpl.name}" as template`, 'success');
      },

      archiveProject: (id, archived = true) => {
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, archived } : p)),
        }));
        get().addToast(archived ? 'Project archived' : 'Project restored');
      },

      addTask: (taskData) => {
        const task: Task = {
          ...taskData,
          id: uid('t'),
          trackedMinutes: 0,
        };
        set((s) => ({ tasks: [task, ...s.tasks] }));
        get().addToast(`Task "${task.title}" created`, 'success');
      },

      updateTask: (taskId, patch) => {
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
        }));
      },

      deleteTask: (taskId) => {
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== taskId),
        }));
        get().addToast('Task removed');
      },

      updateTaskStatus: (taskId, status) => {
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
        }));
      },

      setTaskPlannedDay: (taskId, day, slot) => {
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId ? { ...t, plannedDay: day, ...(slot ? { plannedSlot: slot } : {}) } : t
          ),
        }));
      },

      upsertTimeEntry: (taskId, projectId, day, minutes) => {
        set((s) => {
          const existing = s.timeEntries.find((e) => e.taskId === taskId && e.day === day);
          const nextEntries = existing
            ? s.timeEntries.map((e) =>
                e.id === existing.id ? { ...e, minutes } : e
              )
            : [...s.timeEntries, { id: uid('te'), taskId, projectId, day, minutes, note: '' }];

          const totalForTask = nextEntries
            .filter((e) => e.taskId === taskId)
            .reduce((sum, e) => sum + e.minutes, 0);

          return {
            timeEntries: nextEntries,
            tasks: s.tasks.map((t) =>
              t.id === taskId ? { ...t, trackedMinutes: totalForTask } : t
            ),
          };
        });
      },

      addProposal: (proposalData) => {
        const client = get().clients.find((c) => c.id === proposalData.clientId);
        const lookId = proposalData.look ?? get().lastUsedLook ?? 'Default';
        const today = new Date();
        const valid = new Date(today.getTime() + 30 * 86400000);
        const prop: Proposal = {
          ...proposalData,
          id: uid('pr'),
          look: lookId,
          openedCount: 0,
          archived: false,
          createdAt: proposalData.createdAt ?? today.toISOString().slice(0, 10),
          validUntil: proposalData.validUntil ?? valid.toISOString().slice(0, 10),
          shareToken: proposalData.shareToken ?? Math.random().toString(36).slice(2, 14),
          pricesVisible: proposalData.pricesVisible ?? true,
          scopeIncluded: proposalData.scopeIncluded ?? [
            'Discovery & creative direction',
            'Responsive UI design & component library',
            'Development, QA & launch support',
          ],
          scopeNotIncluded: proposalData.scopeNotIncluded ?? [
            'Paid third-party stock licensing',
            'Ongoing monthly hosting fees',
          ],
          design:
            proposalData.design ??
            createDesignFromLook(lookId, get().branding.brandColor, 'look'),
          pages:
            proposalData.pages ??
            buildDefaultProposalPages({
              title: proposalData.title,
              clientName: client?.name ?? 'Client',
              positioning: proposalData.positioning,
              terms: proposalData.terms,
              blank: proposalData.sourceType === 'blank',
            }),
        };
        set((s) => ({
          proposals: [prop, ...s.proposals],
          lastUsedLook: lookId,
        }));
        get().addToast(`Proposal ${prop.number} created`, 'success');
        return prop;
      },

      updateProposal: (id, patch) => {
        set((s) => ({
          proposals: s.proposals.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        }));
      },

      updateProposalStatus: (id, status) => {
        set((s) => ({
          proposals: s.proposals.map((p) => (p.id === id ? { ...p, status } : p)),
        }));
        get().addToast(`Proposal marked ${status}`, 'success');
      },

      duplicateProposal: (id) => {
        const orig = get().proposals.find((p) => p.id === id);
        if (!orig) return null;
        const copy: Proposal = {
          ...orig,
          id: uid('pr'),
          title: `${orig.title} (Copy)`,
          number: `P-2026-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          status: 'Pending',
          openedCount: 0,
          signedBy: undefined,
          signedAt: undefined,
          shareToken: Math.random().toString(36).slice(2, 14),
        };
        set((s) => ({ proposals: [copy, ...s.proposals] }));
        get().addToast(`Duplicated "${orig.title}"`, 'success');
        return copy;
      },

      archiveProposal: (id, archived = true) => {
        set((s) => ({
          proposals: s.proposals.map((p) => (p.id === id ? { ...p, archived } : p)),
        }));
        get().addToast(archived ? 'Proposal archived' : 'Proposal restored');
      },

      convertProposalToProject: (id) => {
        const prop = get().proposals.find((p) => p.id === id);
        if (!prop) return null;
        const total = prop.services.reduce((sum, item) => sum + item.price, 0);
        const proj = get().addProject({
          clientId: prop.clientId,
          name: prop.title,
          status: 'Active',
          statusColor: '#00DE48',
          dueDate: prop.validUntil ?? '2027-02-01',
          budget: total,
        });
        get().addToast(`Converted "${prop.title}" to Project`, 'success');
        return proj;
      },

      setLastUsedLook: (look) => set({ lastUsedLook: look }),

      saveProposalAsTemplate: (proposalId) => {
        const prop = get().proposals.find((p) => p.id === proposalId);
        if (!prop) return;
        const tpl: ProposalTemplate = {
          id: uid('ptpl'),
          title: prop.title,
          look: prop.look ?? 'Default',
          positioning: prop.positioning,
          services: prop.services,
          terms: prop.terms,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        set((s) => ({ proposalTemplates: [tpl, ...s.proposalTemplates] }));
        get().addToast(`Saved "${prop.title}" to Your templates`, 'success');
      },

      signProposal: (id, signedBy, signedEmail) => {
        const prop = get().proposals.find((p) => p.id === id);
        if (!prop) return;
        set((s) => ({
          proposals: s.proposals.map((p) =>
            p.id === id
              ? {
                  ...p,
                  status: 'Accepted',
                  signedBy,
                  signedEmail,
                  signedAt: new Date().toISOString().slice(0, 10),
                }
              : p
          ),
        }));
        const total = prop.services.reduce((sum, item) => sum + item.price, 0);
        get().addProject({
          clientId: prop.clientId,
          name: prop.title,
          status: 'Active',
          statusColor: '#00DE48',
          dueDate: prop.validUntil ?? '2027-02-01',
          budget: total,
        });
        get().addToast(`Proposal signed by ${signedBy} — Project created automatically!`, 'success');
      },

      addInvoice: (invoiceData) => {
        const inv: Invoice = {
          ...invoiceData,
          id: uid('inv'),
          archived: false,
        };
        set((s) => ({ invoices: [inv, ...s.invoices] }));
        get().addToast(`Invoice ${inv.number} created`, 'success');
        return inv;
      },

      updateInvoice: (id, patch) => {
        set((s) => ({
          invoices: s.invoices.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        }));
      },

      updateInvoiceStatus: (id, status) => {
        set((s) => ({
          invoices: s.invoices.map((i) => (i.id === id ? { ...i, status } : i)),
        }));
        get().addToast(`Invoice marked ${status}`, 'success');
      },

      archiveInvoice: (id, archived = true) => {
        set((s) => ({
          invoices: s.invoices.map((i) => (i.id === id ? { ...i, archived } : i)),
        }));
        get().addToast(archived ? 'Invoice archived' : 'Invoice restored');
      },

      setDefaultCurrency: (currency) => {
        set({ defaultCurrency: currency });
        get().addToast(`Default currency saved (${currency})`, 'success');
      },

      setDefaultTaxRate: (rate) => {
        set({ defaultTaxRate: rate });
        get().addToast(`Default tax saved (${rate}%)`, 'success');
      },

      addToItemLibrary: (item) => {
        set((s) => ({
          itemLibrary: [
            { id: uid('lib'), name: item.name, description: item.description, rate: item.rate },
            ...s.itemLibrary,
          ],
        }));
        get().addToast(`Saved "${item.name || 'Item'}" to library`, 'success');
      },

      addMeeting: (meetingData) => {
        const m: Meeting = {
          ...meetingData,
          id: uid('m'),
          archived: false,
        };
        set((s) => ({ meetings: [m, ...s.meetings] }));
        get().addToast(`Meeting "${m.title}" scheduled`, 'success');
      },

      updateMeeting: (id, patch) => {
        set((s) => ({
          meetings: s.meetings.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        }));
      },

      addResearchReport: (businessName, url, links, focus) => {
        const cleanDomain = url.replace(/^https?:\/\//, '').split('/')[0] || url;
        const report: ResearchReport = {
          id: uid('r'),
          businessName,
          url: cleanDomain,
          links: links && links.length > 0 ? links : [url],
          focus,
          status: 'Ready',
          usedInMeetings: 'Not used yet',
          createdAt: new Date().toISOString().slice(0, 10),
          brandSummary: `${businessName} (${cleanDomain}) presents a modern digital identity with clear positioning in its category and strong visual hierarchy.`,
          marketSummary: `Growing mid-market segment with opportunities in direct-to-consumer storytelling and high-contrast digital touchpoints.`,
          competitors: [`${businessName} Peer A`, `${businessName} Peer B`, 'Category Leader Co.'],
          palette: [
            { name: 'Primary', hex: '#1C64F5' },
            { name: 'Charcoal', hex: '#343434' },
            { name: 'Warm Tint', hex: '#F5F6F6' },
          ],
          offerings: [
            { name: 'Core Offering', price: 'Custom', idealFor: 'Primary target segment' },
          ],
          kpis: [
            { label: 'Positioning', value: 'Mid–Premium' },
            { label: 'Digital Presence', value: 'Active' },
          ],
          swot: {
            strengths: ['Clear core value proposition'],
            weaknesses: ['Opportunity to sharpen visual differentiation'],
            opportunities: ['Bundled service or digital upgrade'],
            threats: ['Category incumbents'],
          },
          sources: links && links.length > 0 ? links : [url],
          archived: false,
        };
        set((s) => ({ researchReports: [report, ...s.researchReports] }));
        get().addToast(`Research report generated for ${businessName}`, 'success');
        return report;
      },

      updateResearchReport: (id, patch) => {
        set((s) => ({
          researchReports: s.researchReports.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        }));
      },

      archiveResearchReport: (id, archived = true) => {
        set((s) => ({
          researchReports: s.researchReports.map((r) => (r.id === id ? { ...r, archived } : r)),
        }));
        get().addToast(archived ? 'Research report archived' : 'Research report restored');
      },

      addClientUpdate: (updateData) => {
        const u: ClientUpdate = {
          ...updateData,
          id: uid('u'),
          sentAt: new Date().toISOString().slice(0, 10),
        };
        set((s) => ({ clientUpdates: [u, ...s.clientUpdates] }));
        get().addToast('Client update sent', 'success');
      },

      createPortalForProject: (projectId) => {
        const proj = get().projects.find((p) => p.id === projectId);
        if (!proj) return null;
        const existing = get().clientPortals.find((cp) => cp.projectId === projectId);
        if (existing) return existing;
        const client = get().clients.find((c) => c.id === proj.clientId);
        const slug = proj.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const portal: ClientPortal = {
          id: uid('cp'),
          clientId: proj.clientId,
          projectId: proj.id,
          slug,
          status: 'Live',
          updatedAt: new Date().toISOString().slice(0, 10),
          welcomeNote: `Welcome ${client?.contactName?.split(' ')[0] ?? 'there'} — track milestones, deliverables, and requests for ${proj.name}.`,
          scopeIncluded: ['Core project deliverables', 'Weekly status updates'],
          scopeExcluded: ['Out-of-scope change requests'],
          deliverables: [],
          requests: [],
          layoutSections: [
            { id: 'milestones', label: 'Milestones', visible: true },
            { id: 'scope', label: 'Scope', visible: true },
            { id: 'deliverables', label: 'Deliverables', visible: true },
            { id: 'requests', label: 'Requests', visible: true },
            { id: 'files', label: 'Shared files', visible: true },
          ],
          milestones: [
            { id: uid('pm'), title: 'Brief', status: 'Approved' },
            { id: uid('pm'), title: 'Concept', status: 'Pending' },
            { id: uid('pm'), title: 'Design', status: 'Pending' },
            { id: uid('pm'), title: 'Revisions', status: 'Pending' },
            { id: uid('pm'), title: 'Handoff', status: 'Pending' },
          ],
          feedback: [],
        };
        set((s) => ({ clientPortals: [portal, ...s.clientPortals] }));
        get().addToast(`Client portal created for ${proj.name}`, 'success');
        return portal;
      },

      updatePortal: (portalId, patch) => {
        set((s) => ({
          clientPortals: s.clientPortals.map((cp) =>
            cp.id === portalId ? { ...cp, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : cp
          ),
        }));
      },

      addPortalDeliverable: (portalId, deliv) => {
        set((s) => ({
          clientPortals: s.clientPortals.map((cp) =>
            cp.id === portalId
              ? {
                  ...cp,
                  updatedAt: new Date().toISOString().slice(0, 10),
                  deliverables: [
                    { ...deliv, id: uid('pd'), status: 'Pending' },
                    ...cp.deliverables,
                  ],
                }
              : cp
          ),
        }));
        get().addToast(`Deliverable "${deliv.name}" added`, 'success');
      },

      updatePortalDeliverableStatus: (portalId, deliverableId, status) => {
        set((s) => ({
          clientPortals: s.clientPortals.map((cp) =>
            cp.id === portalId
              ? {
                  ...cp,
                  deliverables: cp.deliverables.map((d) =>
                    d.id === deliverableId ? { ...d, status } : d
                  ),
                }
              : cp
          ),
        }));
        get().addToast(`Deliverable marked "${status}"`, 'success');
      },

      addPortalRequest: (portalId, req) => {
        set((s) => ({
          clientPortals: s.clientPortals.map((cp) =>
            cp.id === portalId
              ? {
                  ...cp,
                  updatedAt: new Date().toISOString().slice(0, 10),
                  requests: [{ ...req, id: uid('prq'), status: 'Pending' }, ...cp.requests],
                }
              : cp
          ),
        }));
        get().addToast(`Request "${req.title}" added`, 'success');
      },

      submitPortalRequest: (portalId, requestId, response) => {
        set((s) => ({
          clientPortals: s.clientPortals.map((cp) =>
            cp.id === portalId
              ? {
                  ...cp,
                  requests: cp.requests.map((r) =>
                    r.id === requestId ? { ...r, status: 'Submitted', response } : r
                  ),
                }
              : cp
          ),
        }));
        get().addToast('Request response submitted', 'success');
      },

      updatePortalMilestone: (portalId, milestoneId, status) => {
        set((s) => ({
          clientPortals: s.clientPortals.map((cp) =>
            cp.id === portalId
              ? {
                  ...cp,
                  milestones: cp.milestones.map((m) =>
                    m.id === milestoneId ? { ...m, status } : m
                  ),
                }
              : cp
          ),
        }));
        get().addToast(`Milestone marked "${status}"`, 'success');
      },

      addPortalFeedback: (portalId, author, text) => {
        set((s) => ({
          clientPortals: s.clientPortals.map((cp) =>
            cp.id === portalId
              ? {
                  ...cp,
                  feedback: [
                    ...cp.feedback,
                    { id: uid('pf'), author, text, createdAt: 'Just now' },
                  ],
                }
              : cp
          ),
        }));
      },

      updateDiscovery: (patch) => {
        set((s) => ({ discovery: { ...s.discovery, ...patch } }));
      },

      sendAgentPrompt: (prompt) => {
        const state = get();
        const userMsg: AgentMessage = {
          id: uid('am'),
          role: 'user',
          content: prompt,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        const lower = prompt.toLowerCase();
        const todayTasks = state.tasks.filter((t) => t.dueDate === 'Today');
        const activeProjects = state.projects.filter((p) => !p.archived);
        const totalHours = Math.round(
          state.tasks.reduce((sum, t) => sum + t.trackedMinutes, 0) / 60
        );

        let reply = '';
        const toolCalls: AgentMessage['toolCalls'] = [];

        if (lower.includes('invoice') || lower.includes('bill')) {
          toolCalls.push({
            id: uid('tc'),
            name: 'draft_invoice',
            label: 'Read logged hours & active projects',
            resultCount: activeProjects.length,
          });
          reply = `Based on your ${totalHours}h logged across ${activeProjects.length} active projects, I recommend invoicing Kova Roasters for the remaining 50% ($6,000) upon press proof sign-off, and sending Nori Health's December retainer ($4,500).`;
        } else if (lower.includes('update') || lower.includes('client')) {
          toolCalls.push({
            id: uid('tc'),
            name: 'draft_client_update',
            label: 'Summarized project milestones',
            resultCount: activeProjects.length,
          });
          reply = `Drafted a status update for Kova Roasters: "Hi Maya — 250g pouch typography is wrapping today and we're prepping the CMYK press proof for Dec 11. Your Client Portal is ready for final dieline approval."`;
        } else {
          toolCalls.push({
            id: uid('tc'),
            name: 'list_today_tasks',
            label: "Scanned today's tasks & deadlines",
            resultCount: todayTasks.length,
          });
          reply = `You have ${todayTasks.length} tasks due today (${todayTasks.map((t) => t.title).join('; ')}), plus ${state.proposals.filter((p) => p.status === 'Opened').length} opened proposal awaiting follow-up. Focus first on the Kova 250g pouch typography before your 2:00 PM press check.`;
        }

        const assistantMsg: AgentMessage = {
          id: uid('am'),
          role: 'assistant',
          content: reply,
          toolCalls,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        set((s) => ({ agentMessages: [...s.agentMessages, userMsg, assistantMsg] }));
      },
    }),
    {
      name: 'monodesk-workspace-v1',
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<AppState>) ?? {};
        const defaultSections = [
          { id: 'milestones' as const, label: 'Milestones', visible: true },
          { id: 'scope' as const, label: 'Scope', visible: true },
          { id: 'deliverables' as const, label: 'Deliverables', visible: true },
          { id: 'requests' as const, label: 'Requests', visible: true },
          { id: 'files' as const, label: 'Shared files', visible: true },
        ];
        return {
          ...currentState,
          ...persisted,
          features: { ...currentState.features, ...(persisted.features ?? {}) },
          branding: { ...currentState.branding, ...(persisted.branding ?? {}) },
          clientPortals: (persisted.clientPortals ?? currentState.clientPortals).map((cp) => ({
            ...cp,
            status: cp.status ?? 'Live',
            updatedAt: cp.updatedAt ?? '2026-12-12',
            scopeIncluded: cp.scopeIncluded ?? [],
            scopeExcluded: cp.scopeExcluded ?? [],
            deliverables: cp.deliverables ?? [],
            requests: cp.requests ?? [],
            layoutSections: cp.layoutSections ?? defaultSections,
            milestones: cp.milestones ?? [],
            feedback: cp.feedback ?? [],
          })),
        };
      },
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        userName: state.userName,
        userEmail: state.userEmail,
        themeMode: state.themeMode,
        sidebarCompact: state.sidebarCompact,
        plan: state.plan,
        features: state.features,
        branding: state.branding,
        clients: state.clients,
        leads: state.leads,
        projects: state.projects,
        tasks: state.tasks,
        timeEntries: state.timeEntries,
        proposals: state.proposals,
        proposalTemplates: state.proposalTemplates,
        invoices: state.invoices,
        meetings: state.meetings,
        researchReports: state.researchReports,
        clientUpdates: state.clientUpdates,
        clientPortals: state.clientPortals,
        discovery: state.discovery,
        agentMessages: state.agentMessages,
      }),
    }
  )
);
