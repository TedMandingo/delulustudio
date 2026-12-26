import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { AppShell } from './components/shell/AppShell';
import { CommandPalette } from './components/chrome/CommandPalette';
import { GlobalTimer } from './components/chrome/GlobalTimer';
import { ShortcutsModal } from './components/chrome/ShortcutsModal';
import { RouteErrorBoundary } from './components/chrome/RouteErrorBoundary';
import { ToastContainer } from './components/ui/Toast';
import { RouteLoading } from './components/ui/FeedbackStates';

const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const TodayPage = lazy(() => import('./pages/TodayPage').then((m) => ({ default: m.TodayPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const PlannerPage = lazy(() => import('./pages/PlannerPage').then((m) => ({ default: m.PlannerPage })));
const TimeTrackingPage = lazy(() => import('./pages/TimeTrackingPage').then((m) => ({ default: m.TimeTrackingPage })));
const ClientsPage = lazy(() => import('./pages/ClientsPage').then((m) => ({ default: m.ClientsPage })));
const LeadsPage = lazy(() => import('./pages/LeadsPage').then((m) => ({ default: m.LeadsPage })));
const ProposalsPage = lazy(() => import('./pages/ProposalsPage').then((m) => ({ default: m.ProposalsPage })));
const ProposalEditorPage = lazy(() => import('./pages/ProposalEditorPage').then((m) => ({ default: m.ProposalEditorPage })));
const ProposalClientPreviewPage = lazy(() => import('./pages/ProposalClientPreviewPage').then((m) => ({ default: m.ProposalClientPreviewPage })));
const InvoicesPage = lazy(() => import('./pages/InvoicesPage').then((m) => ({ default: m.InvoicesPage })));
const InvoiceEditorPage = lazy(() => import('./pages/InvoiceEditorPage').then((m) => ({ default: m.InvoiceEditorPage })));
const PortalHomePage = lazy(() => import('./pages/PortalHomePage').then((m) => ({ default: m.PortalHomePage })));
const ClientPortalPage = lazy(() => import('./pages/ClientPortalPage').then((m) => ({ default: m.ClientPortalPage })));
const ClientUpdatesPage = lazy(() => import('./pages/ClientUpdatesPage').then((m) => ({ default: m.ClientUpdatesPage })));
const MeetingsPage = lazy(() => import('./pages/MeetingsPage').then((m) => ({ default: m.MeetingsPage })));
const ResearchPage = lazy(() => import('./pages/ResearchPage').then((m) => ({ default: m.ResearchPage })));
const AgentPage = lazy(() => import('./pages/AgentPage').then((m) => ({ default: m.AgentPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const AppRoutes: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const themeMode = useAppStore((s) => s.themeMode);
  const branding = useAppStore((s) => s.branding);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  const gPressedAt = useRef<number>(0);

  // Sync theme class
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('t_light', 't_dark');
    root.classList.add(themeMode === 'dark' ? 't_dark' : 't_light');
  }, [themeMode]);

  // Sync workspace dynamic fonts
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty(
      '--font-body',
      `'${branding.primaryFont}', -apple-system, BlinkMacSystemFont, sans-serif`
    );
    root.style.setProperty(
      '--font-heading',
      `'${branding.headingFont}', -apple-system, BlinkMacSystemFont, sans-serif`
    );
  }, [branding.primaryFont, branding.headingFont]);

  // Global keyboard shortcuts (Cmd/Ctrl+K, ?, G+D/P/C/I/T)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }

      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'g') {
        gPressedAt.current = Date.now();
        return;
      }

      if (Date.now() - gPressedAt.current < 800) {
        gPressedAt.current = 0;
        if (key === 'd') navigate('/dashboard');
        else if (key === 'p') navigate('/projects');
        else if (key === 'c') navigate('/clients');
        else if (key === 'i') navigate('/invoices');
        else if (key === 't') navigate('/today');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, setCommandPaletteOpen, setShortcutsOpen]);

  const wrap = (label: string, element: React.ReactNode) => (
    <RouteErrorBoundary>
      <Suspense fallback={<RouteLoading label={`Loading ${label}…`} />}>{element}</Suspense>
    </RouteErrorBoundary>
  );

  if (!isAuthenticated) {
    return (
      <>
        <Routes>
          <Route path="/login" element={wrap('Login', <LoginPage />)} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      <Routes>
        <Route path="/login" element={wrap('Login', <LoginPage />)} />
        <Route path="/p/:slug/:token/proposal" element={wrap('Proposal Preview', <ProposalClientPreviewPage />)} />
        <Route
          path="*"
          element={
            <AppShell>
              <Routes>
                <Route path="/" element={<Navigate to="/today" replace />} />
                <Route path="/today" element={wrap('Today', <TodayPage />)} />
                <Route path="/dashboard" element={wrap('Dashboard', <DashboardPage />)} />
                <Route path="/projects" element={wrap('Projects', <ProjectsPage />)} />
                <Route path="/projects/archived" element={wrap('Archived Projects', <ProjectsPage />)} />
                <Route path="/projects/:id" element={wrap('Project', <ProjectsPage />)} />
                <Route path="/planner" element={wrap('Planner', <PlannerPage />)} />
                <Route path="/time" element={wrap('Time Tracking', <TimeTrackingPage />)} />
                <Route path="/clients" element={wrap('Clients', <ClientsPage />)} />
                <Route path="/clients/archived" element={wrap('Archived Clients', <ClientsPage />)} />
                <Route path="/clients/:id" element={wrap('Client Detail', <ClientsPage />)} />
                <Route path="/leads" element={wrap('Leads', <LeadsPage />)} />
                <Route path="/leads/archived" element={wrap('Archived Leads', <LeadsPage />)} />
                <Route path="/proposals" element={wrap('Proposals', <ProposalsPage />)} />
                <Route path="/proposals/:id" element={wrap('Proposal Editor', <ProposalEditorPage />)} />
                <Route path="/proposals/archived" element={wrap('Archived Proposals', <ProposalsPage />)} />
                <Route path="/invoices" element={wrap('Invoices', <InvoicesPage />)} />
                <Route path="/invoices/new" element={wrap('New Invoice', <InvoiceEditorPage />)} />
                <Route path="/invoices/:id" element={wrap('Invoice Editor', <InvoiceEditorPage />)} />
                <Route path="/invoices/archived" element={wrap('Archived Invoices', <InvoicesPage />)} />
                <Route path="/invoices/recurring" element={wrap('Recurring Invoices', <InvoicesPage />)} />
                <Route path="/portal-home" element={wrap('Client Portals', <PortalHomePage />)} />
                <Route path="/client-portal" element={wrap('Client Portals', <PortalHomePage />)} />
                <Route path="/client-portal/:slug" element={wrap('Client Portal', <ClientPortalPage />)} />
                <Route path="/client-updates" element={wrap('Client Updates', <ClientUpdatesPage />)} />
                <Route path="/meetings" element={wrap('Meetings', <MeetingsPage />)} />
                <Route path="/meetings/archived" element={wrap('Archived Meetings', <MeetingsPage />)} />
                <Route path="/meetings/:id/agenda" element={wrap('Meeting Agenda', <MeetingsPage />)} />
                <Route path="/research" element={wrap('Research', <ResearchPage />)} />
                <Route path="/research/archived" element={wrap('Archived Research', <ResearchPage />)} />
                <Route path="/research/:id" element={wrap('Research Report', <ResearchPage />)} />
                <Route path="/research-reports" element={wrap('Research Reports', <ResearchPage />)} />
                <Route path="/agent" element={wrap('Co-worker', <AgentPage />)} />
                <Route path="/agent/new" element={wrap('Co-worker', <AgentPage />)} />
                <Route path="/agent/basewidget" element={wrap('Widget Builder', <AgentPage />)} />
                <Route path="/agent/colorpalette" element={wrap('Color Palette', <AgentPage />)} />
                <Route path="/settings/*" element={wrap('Settings', <SettingsPage />)} />
                <Route path="*" element={wrap('Not Found', <NotFoundPage />)} />
              </Routes>
            </AppShell>
          }
        />
      </Routes>
      <CommandPalette />
      <GlobalTimer />
      <ShortcutsModal />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export const App: React.FC = () => (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
);

export default App;
