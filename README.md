# MonoDesk

An all-in-one workspace for freelance creative professionals, studios, and agencies — *Less Admin. More creative flow.*

## Features

- **Today & Dashboard**: Daily briefing with collapsible focus sections, due tasks, activity feed, and day timeline.
- **Win Work**:
  - **Leads**: Kanban pipeline with one-click conversion to Client & Project.
  - **Research**: Generate brand, market, and competitor intelligence reports from a business name and URL.
  - **Meetings**: Structured pre-call agendas, live notes, and post-call recaps.
  - **Discover**: 6-step onboarding wizard (positioning, services, ideal clients, exclusions, experience, meeting host).
  - **Proposals**: Branded proposals with open tracking, e-signature capture, and automatic project creation on sign.
- **Deliver Work**:
  - **Projects**: Kanban board (drag-and-drop), list view, project detail tabs (`Projects`, `Clients`, `Files`), and archiving.
  - **Planner**: Weekly Mon–Sun schedule with multi-filter bar and inline tracked hours.
  - **Time Tracking**: Day / Week / Month grid with inline editable cells and a persistent global timer.
  - **Invoices**: 20 invoice templates, Draft → Sent → Paid lifecycle, recurring invoices, and Bank Transfer / PayPal options.
- **Relationships & AI**:
  - **Clients**: Sortable client directory with detail drawers and archiving.
  - **Client Portals**: Shareable, branded client-facing spaces with milestone approvals and feedback threads.
  - **Client Updates**: One-click status updates drafted from live project data.
  - **Co-worker (AI)**: Workspace-aware assistant with inline tool-call cards, widget builder, and color palette inspector.
- **Global Chrome**: `Cmd/Ctrl + K` Command Palette, persistent Global Timer, `G + D/P/C/I/T` navigation chords, `?` shortcuts modal, and Light / Dark mode.

## Tech Stack

- React 19 + TypeScript + Vite
- React Router (route-level code splitting & error boundaries)
- Zustand (persisted workspace state)
- Lucide React (unified 1.5px stroke icon system)
- Token-driven CSS variables + TypeScript theme (`design/tokens.json`, `design/tokens.css`, `src/theme/`)

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Deploy to Render

This repository includes a [`render.yaml`](./render.yaml) Blueprint configured as a Render Static Site with SPA fallback routing (`/*` → `/index.html`).

1. Push your changes to GitHub.
2. In the [Render Dashboard](https://dashboard.render.com/), click **New +** → **Blueprint** (or **Static Site**).
3. Connect the `TedMandingo/delulustudio` repository.
4. Render will automatically detect `render.yaml` (`npm install && npm run build`, publish directory `dist`, and SPA rewrite rules) and deploy your site.
