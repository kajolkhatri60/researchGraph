# Requirements Document

## Introduction

The ResearchGraph Foundation establishes the complete structural base of the ResearchGraph application: monorepo scaffold, design system, app shell, backend skeleton, LLM gateway, and a seeded demo workspace. It is a greenfield build on a clean scaffold (`apps/api/.gitkeep`, `apps/web/.gitkeep`). No canvas nodes, agents, runner, or ingestion are in scope. All subsequent features build on top of this foundation.

## Glossary

- **Web App**: The React 18 + TypeScript + Vite frontend located at `apps/web`.
- **API**: The Python 3.12 + FastAPI + SQLite backend located at `apps/api`.
- **Monorepo**: The single repository containing both Web App and API under `apps/`.
- **Design System**: The set of CSS custom properties, Tailwind configuration, fonts, and shadcn/ui component themes that express the visual language of ResearchGraph.
- **App Shell**: The persistent top-level layout rendered by the Web App: left icon rail, top bar, center area, and right inspector.
- **Left Rail**: The 56px-wide vertical icon strip on the left edge of the App Shell.
- **Top Bar**: The horizontal bar at the top of the App Shell containing the workspace name, view switcher, and search trigger.
- **Inspector**: The 360px-wide collapsible right panel with four tabs: Details, Agents, Runs, Memory.
- **View Switcher**: The segmented control in the Top Bar that switches between Graph, Topic, and List views.
- **Command Palette**: The overlay triggered by Cmd/Ctrl+K, powered by cmdk, for keyboard-driven navigation and search.
- **LLM Gateway**: The module at `apps/api/llm/gateway.py` that routes all LLM calls with provider failover, retries, and logging.
- **Provider**: One of the configured LLM providers (Groq, Gemini, OpenRouter, local Ollama) whose credentials come from `.env`.
- **Demo Workspace**: The single workspace auto-created on first run, used to demonstrate the application without manual setup.
- **Migration**: A versioned Alembic script that creates or modifies the SQLite schema.
- **WebSocket Channel**: A per-workspace WebSocket connection at `ws://<host>/ws/{workspace_id}` over which the API broadcasts live events.
- **Design Token**: A CSS custom property defined on `:root` and `[data-theme="dark"]` that encodes a color, spacing, or radius value.
- **uv**: The Python package and environment manager used exclusively for the API; system Python is never used.
- **Vite Proxy**: The `/api` → `http://localhost:8000` proxy configured in `vite.config.ts`, eliminating the need for CORS configuration in development.
- **Inspector State**: The open/closed and active-tab state of the Inspector, persisted in `localStorage` and defaulting to open on first visit.
- **Health Endpoint**: The `GET /health` route that returns API status and provider reachability.
- **EARS**: Easy Approach to Requirements Syntax — the pattern language used for all acceptance criteria in this document.

---

## Requirements

### Requirement 1: Monorepo Scaffold and Dev Scripts

**User Story:** As a developer, I want a single command to start either application so that I can begin development immediately on a clean machine without manual setup steps.

#### Acceptance Criteria

1. THE Monorepo SHALL contain a `package.json` at the root with a `dev:web` script that starts the Web App development server via `vite` and a `dev:api` script that starts the API via `uv run uvicorn`.
2. WHEN a developer runs `npm run dev:web` from the repository root on a clean machine, THE Web App SHALL start and serve on `http://localhost:5173` without requiring any manual configuration steps beyond copying `.env.example` to `.env`.
3. WHEN a developer runs `npm run dev:api` from the repository root on a clean machine, THE API SHALL start and serve on `http://localhost:8000` without requiring any manual configuration steps beyond copying `.env.example` to `.env`.
4. THE Monorepo SHALL contain a `pyproject.toml` at `apps/api/` that declares all Python dependencies and pins Python to 3.12 via `uv`.
5. THE Monorepo SHALL contain a `package.json` at `apps/web/` that declares all Node dependencies for the Web App.
6. THE Web App SHALL proxy all requests to `/api/*` to `http://localhost:8000` via the `vite.config.ts` Vite Proxy, with no additional CORS configuration required in development.
7. THE Monorepo SHALL contain a `.env.example` at the repository root listing `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `TELEGRAM_BOT_TOKEN`, and `OLLAMA_BASE_URL` with empty or default values and no secrets.

---

### Requirement 2: Design System

**User Story:** As a developer, I want a complete set of design tokens, font configuration, and themed shadcn/ui primitives so that all UI components share a consistent visual language in both light and dark modes.

#### Acceptance Criteria

1. THE Design System SHALL define all Design Tokens as CSS custom properties on `:root` for light mode: `--bg: #FAFAF9`, `--surface: #FFFFFF`, `--surface-2: #F4F4F2`, `--border: #E4E4E0`, `--text: #1C1917`, `--text-muted: #6B6B66`, `--accent: #1F4FD8`, `--status-success: #1E7F5C`, `--status-warning: #B7791F`, `--status-danger: #B42318`.
2. THE Design System SHALL define all Design Tokens as CSS custom properties on `[data-theme="dark"]` for dark mode: `--bg: #0E0F11`, `--surface: #151719`, `--surface-2: #1B1E21`, `--border: #25282C`, `--text: #E8EAEC`, `--text-muted: #9A9FA5`, `--accent: #5B86F0`.
3. THE Design System SHALL load Inter as the primary UI font and JetBrains Mono as the monospace font, applied globally via CSS.
4. THE Design System SHALL configure Tailwind CSS to reference all Design Tokens as utility classes (e.g., `bg-surface`, `text-muted`, `border-border`).
5. THE Design System SHALL provide themed shadcn/ui components for: Button, Input, Tabs, Dialog, Tooltip, Dropdown Menu, Badge, Skeleton, and Command (command palette host).
6. WHEN the `[data-theme="dark"]` attribute is present on the `<html>` element, THE Design System SHALL apply all dark-mode Design Tokens without a page reload.
7. THE Design System SHALL apply a 4px spacing grid, border radii of 6px for controls, 10px for cards, and 14px for panels, expressed as CSS custom properties.
8. THE Design System SHALL use Inter at sizes 12, 13, 14, 16, 20, and 28px and weights 400, 500, and 600 only, with JetBrains Mono for all code, identifiers, and numeric metric displays.

---

### Requirement 3: App Shell Layout

**User Story:** As a researcher, I want a stable, polished layout with a left rail, top bar, main canvas area, and collapsible right inspector so that I always know where controls and information live.

#### Acceptance Criteria

1. THE App Shell SHALL render a Left Rail of exactly 56px width containing icon-only navigation buttons for each primary section, each with an `aria-label`.
2. THE App Shell SHALL render a Top Bar containing: the active workspace name as plain text, the View Switcher, and a search trigger button that opens the Command Palette.
3. THE App Shell SHALL render a resizable and collapsible Inspector on the right side with a default width of 360px.
4. THE Inspector SHALL contain four tabs labeled Details, Agents, Runs, and Memory, each rendering an empty-state placeholder when no content is available.
5. WHEN a user resizes the Inspector by dragging its left edge, THE Inspector SHALL update its width in real time and persist the new width to `localStorage`.
6. WHEN a user collapses the Inspector, THE App Shell SHALL expand the center area to fill the vacated space with no layout shift.
7. WHEN the Web App is loaded for the first time (no `localStorage` entry exists for Inspector state), THE Inspector SHALL be open by default.
8. WHEN the Web App is loaded on a subsequent visit, THE Inspector SHALL restore its last open/closed state and active tab from `localStorage`.
9. THE View Switcher SHALL render as a segmented control with three options: Graph, Topic, and List; exactly one option SHALL be active at a time.
10. THE App Shell SHALL render an empty-state placeholder in the center area when no view content is available.
11. WHILE the Web App is running, THE App Shell SHALL display no JavaScript console errors under normal operation.
12. THE App Shell SHALL meet WCAG AA contrast requirements, provide visible focus rings on all interactive elements, and support full keyboard navigation.

---

### Requirement 4: Theme Toggle

**User Story:** As a researcher, I want to switch between light, dark, and system-preference themes so that the application is comfortable to use in any lighting condition.

#### Acceptance Criteria

1. THE App Shell SHALL provide a theme toggle control accessible from the Top Bar or Left Rail that offers three options: Light, Dark, and System.
2. WHEN a user selects Light, THE Web App SHALL set `data-theme="light"` on the `<html>` element and persist the choice to `localStorage`.
3. WHEN a user selects Dark, THE Web App SHALL set `data-theme="dark"` on the `<html>` element and persist the choice to `localStorage`.
4. WHEN a user selects System, THE Web App SHALL apply `data-theme="dark"` if `prefers-color-scheme: dark` matches, otherwise `data-theme="light"`, and SHALL update automatically if the OS preference changes.
5. WHEN the Web App loads, THE Web App SHALL read the persisted theme choice from `localStorage` and apply it before first paint to prevent a flash of incorrect theme.

---

### Requirement 5: Command Palette

**User Story:** As a researcher, I want a keyboard-accessible command palette so that I can navigate and trigger actions without reaching for the mouse.

#### Acceptance Criteria

1. WHEN a user presses Cmd+K (macOS) or Ctrl+K (Windows/Linux), THE Command Palette SHALL open as a full-viewport overlay.
2. WHEN the Command Palette is open and a user presses Escape, THE Command Palette SHALL close and return focus to the previously focused element.
3. THE Command Palette SHALL be implemented using the cmdk library and SHALL display a text input at the top for filtering.
4. THE Command Palette SHALL include at minimum the following commands in its initial list: "Switch to Graph view", "Switch to Topic view", "Switch to List view", "Toggle Inspector", and "Toggle theme".
5. WHEN a user types in the Command Palette input, THE Command Palette SHALL filter visible commands to those whose labels contain the typed string (case-insensitive).
6. THE Command Palette SHALL support keyboard navigation through the results list using ArrowUp, ArrowDown, and Enter keys.
7. THE Command Palette overlay SHALL not accumulate multiple instances; opening it while already open SHALL have no effect.

---

### Requirement 6: Backend Skeleton and Database Schema

**User Story:** As a developer, I want a running FastAPI application with the full SQLite schema created via migrations so that all future features can add data without altering the schema contract.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /health` endpoint that returns HTTP 200 with a JSON body containing at minimum `{"status": "ok"}`.
2. THE API SHALL create all database tables defined in the domain model on startup via Alembic migrations, covering: `workspaces`, `nodes`, `edges`, `groups`, `tags`, `node_tags`, `notes`, `agents`, `agent_events`, `claims`, `runs`, and `fixes`.
3. THE API SHALL use SQLModel with SQLite as the database engine, with the database file path configurable via an environment variable defaulting to `researchgraph.db` in the working directory.
4. THE API SHALL enforce all column types, NOT NULL constraints, foreign keys, and check constraints specified in the domain model for every table.
5. IF a migration has already been applied when the API starts, THEN THE API SHALL skip that migration and proceed without error.
6. THE API SHALL be ruff-clean with type hints on all functions and no use of `Any` without an explicit justification comment.

---

### Requirement 7: Workspace CRUD API

**User Story:** As a researcher, I want to create, read, update, and delete workspaces via the API so that the frontend can manage research projects.

#### Acceptance Criteria

1. THE API SHALL expose `POST /api/workspaces` that accepts a JSON body with a required `name` string, creates a workspace record with a generated UUID and UTC timestamps, and returns the created workspace as JSON with HTTP 201.
2. THE API SHALL expose `GET /api/workspaces` that returns a JSON array of all workspace records ordered by `created_at` descending.
3. THE API SHALL expose `GET /api/workspaces/{id}` that returns the workspace record matching `id` as JSON with HTTP 200.
4. IF a request is made to `GET /api/workspaces/{id}` with an `id` that does not exist, THEN THE API SHALL return HTTP 404 with a JSON error body.
5. THE API SHALL expose `PATCH /api/workspaces/{id}` that accepts a JSON body with an optional `name` string, updates the workspace record, sets `updated_at` to the current UTC time, and returns the updated workspace as JSON with HTTP 200.
6. THE API SHALL expose `DELETE /api/workspaces/{id}` that deletes the workspace record and returns HTTP 204 with no body.
7. IF a request is made to `DELETE /api/workspaces/{id}` with an `id` that does not exist, THEN THE API SHALL return HTTP 404 with a JSON error body.
8. WHEN a workspace is created, THE API SHALL generate its `id` as a UUID version 4 string.

---

### Requirement 8: WebSocket Channel

**User Story:** As a developer, I want a per-workspace WebSocket channel so that the frontend can receive live agent events pushed from the backend.

#### Acceptance Criteria

1. THE API SHALL expose a WebSocket endpoint at `ws://<host>/ws/{workspace_id}` that accepts connections for any valid `workspace_id`.
2. WHEN a client connects to the WebSocket Channel for a workspace, THE API SHALL immediately send a JSON message of the form `{"type": "connected", "workspace_id": "<id>"}`.
3. WHEN a client connects to the WebSocket Channel for a workspace, THE API SHALL send a test event JSON message of the form `{"type": "test_event", "message": "WebSocket active", "workspace_id": "<id>"}` within 1 second of connection.
4. WHEN a WebSocket client disconnects, THE API SHALL remove the connection from its active-connection registry without raising an unhandled exception.
5. THE Web App SHALL establish a WebSocket connection to the channel for the active workspace on load and SHALL display the received test event message in a visible area of the UI (such as the Inspector or a status bar).
6. WHILE a WebSocket connection is open, THE API SHALL keep the connection alive and handle incoming messages without crashing.

---

### Requirement 9: LLM Gateway

**User Story:** As a developer, I want a single gateway module for all LLM calls with automatic provider failover so that the application continues to function when any one provider is unavailable.

#### Acceptance Criteria

1. THE LLM Gateway SHALL be implemented exclusively in `apps/api/llm/gateway.py`; no other module SHALL make direct LLM API calls.
2. THE LLM Gateway SHALL read provider credentials from environment variables: `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, and `OLLAMA_BASE_URL`.
3. WHEN an LLM call is made and the primary provider returns an error or is unreachable, THE LLM Gateway SHALL attempt the next configured provider in the failover sequence before returning an error to the caller.
4. THE LLM Gateway SHALL log each LLM call attempt, including provider name, model, and outcome (success or error class), without logging API keys or prompt content.
5. THE API SHALL expose a `GET /api/llm/status` endpoint that returns a JSON object listing each configured Provider and whether it is reachable, based on a lightweight probe (e.g., a minimal completion or a ping).
6. WHEN no configured Provider is reachable, THE LLM Gateway SHALL return a structured error to the caller; THE Web App SHALL display a visible status indicator communicating that no LLM provider is available, and SHALL continue to load and render all non-LLM UI without error.
7. THE LLM Gateway SHALL implement retry logic with a maximum of 3 attempts per provider before moving to the next provider in the failover sequence.

---

### Requirement 10: Demo Workspace Seeding

**User Story:** As a first-time user, I want the application to open a pre-populated demo workspace automatically so that I can explore the interface without any manual setup.

#### Acceptance Criteria

1. WHEN the API starts and no workspaces exist in the database, THE API SHALL create a Demo Workspace with the name "Demo Workspace" and a deterministic UUID.
2. THE API SHALL expose `GET /api/workspaces/demo` that returns the Demo Workspace record, creating it first if it does not exist.
3. WHEN the Web App loads in a browser for the first time (no active workspace stored in `localStorage`), THE Web App SHALL request `GET /api/workspaces/demo` and set the returned workspace as the active workspace.
4. WHEN the Web App loads in a browser on a subsequent visit with an active workspace stored in `localStorage`, THE Web App SHALL restore the stored active workspace without redirecting to the Demo Workspace.
5. THE Web App SHALL display the active workspace name in the Top Bar at all times when a workspace is loaded.
