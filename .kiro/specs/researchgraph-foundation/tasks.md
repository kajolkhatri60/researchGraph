# Implementation Plan: ResearchGraph Foundation

## Overview

Build the full foundation layer for ResearchGraph: monorepo scaffold, design system, app shell, theme system, command palette, FastAPI backend, full 12-table SQLite schema, Workspace CRUD, WebSocket channel, LLM gateway, and demo workspace seeding. The two applications (React frontend + FastAPI backend) are built in parallel after the scaffold is established, then wired together.

## Tasks

- [x] 1. Monorepo scaffold and environment setup
  - Create root `package.json` with `dev:web` script (`npm --prefix apps/web run dev`) and `dev:api` script (`uv run --directory apps/api uvicorn main:app --reload --port 8000`)
  - Create `apps/api/.python-version` containing exactly `3.12` so uv pins the interpreter; never reference or invoke the system Python anywhere in this project
  - Create `.env.example` at the repository root listing `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `TELEGRAM_BOT_TOKEN`, `OLLAMA_BASE_URL`, and `DATABASE_URL` with empty or default values and no secrets
  - Create `apps/web/package.json` with all frontend dependencies: react 18, typescript 5, vite 5, tailwindcss, shadcn/ui, @xyflow/react, zustand, lucide-react, cmdk, framer-motion, @fontsource/inter, @fontsource/jetbrains-mono, vitest, @testing-library/react
  - Create `apps/api/pyproject.toml` pinning Python 3.12 via uv and declaring fastapi, sqlmodel, pydantic, alembic, httpx, pytest, ruff, uvicorn; `uv sync` is the only way to install dependencies
  - Create `apps/web/vite.config.ts` with two proxy entries: `/api` → `http://localhost:8000` (HTTP) and `/ws` → `ws://localhost:8000` with `ws: true` (WebSocket)
  - Create `apps/web/index.html` with the before-first-paint inline theme script (reads `localStorage`, resolves light/dark/system, sets `data-theme` on `<html>` before React mounts)
  - Create `apps/web/tsconfig.json` with `strict: true` and no `any`
  - Add `.gitignore` entries for `node_modules`, `.venv`, `*.db`, `.env`, `.runs/`
  - Create or update `README.md` with a "Run locally" section documenting: (1) `cp .env.example .env`, (2) `npm run dev:web` to start the web app on `http://localhost:5173`, (3) `npm run dev:api` to start the API on `http://localhost:8000`; note that uv manages Python 3.12 via `.python-version` and `uv sync` installs backend dependencies
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 4.5_

- [x] 2. Design system — tokens, fonts, and Tailwind
  - [x] 2.1 Create `apps/web/src/styles/tokens.css` with all CSS custom properties for `:root` (light mode: `--bg: #FAFAF9`, `--surface: #FFFFFF`, `--surface-2: #F4F4F2`, `--border: #E4E4E0`, `--text: #1C1917`, `--text-muted: #6B6B66`, `--accent: #1F4FD8`, `--status-success: #1E7F5C`, `--status-warning: #B7791F`, `--status-danger: #B42318`) and `[data-theme="dark"]` override block (`--bg: #0E0F11`, `--surface: #151719`, `--surface-2: #1B1E21`, `--border: #25282C`, `--text: #E8EAEC`, `--text-muted: #9A9FA5`, `--accent: #5B86F0`)
    - Also define `--radius-control: 6px`, `--radius-card: 10px`, `--radius-panel: 14px`, `--space-unit: 4px`, `--duration-fast: 120ms`, `--duration-normal: 180ms`, and a `prefers-reduced-motion` media query that sets all durations to `0.01ms !important`
    - `#1F4FD8` (cobalt) is the ONLY accent in light mode; `#5B86F0` is the ONLY accent in dark mode — no other accent colors are introduced anywhere
    - Transitions use `ease-out` easing; durations must fall in the 120–180 ms range; reduced-motion override must disable all transitions and animations
    - _Requirements: 2.1, 2.2, 2.6, 2.7_

  - [x] 2.2 Create `apps/web/tailwind.config.ts` extending Tailwind with all design token colors (`bg-bg`, `bg-surface`, `bg-surface-2`, `border-border`, `text-text`, `text-text-muted`, `text-accent`, `bg-status-success`, `bg-status-warning`, `bg-status-danger`) and border-radius utilities (`rounded-control`, `rounded-card`, `rounded-panel`)
    - _Requirements: 2.4_

  - [x] 2.3 Configure `@fontsource/inter` and `@fontsource/jetbrains-mono` in `apps/web/src/styles/globals.css`; apply Inter as `font-family` for `body` at sizes 12/13/14/16/20/28, weights 400/500/600 only; apply JetBrains Mono for `code`, `kbd`, `.mono` class and all metric/ID displays; set `font-variant-numeric: tabular-nums` on the mono class
    - _Requirements: 2.3, 2.8_

- [x] 3. Design system — shadcn/ui component setup
  - [x] 3.1 Initialise shadcn/ui (`npx shadcn-ui@latest init`) and configure it to use CSS variable tokens; install and theme the nine required components: Button, Input, Tabs, Dialog, Tooltip, DropdownMenu, Badge, Skeleton, Command
    - Each component's `className` defaults MUST reference `bg-surface`, `border-border`, `text-text`, `text-text-muted`, and `text-accent` tokens rather than hardcoded colors; no gradients on any surface; no emojis in any component copy
    - _Requirements: 2.5_

  - [x] 3.2 Create `apps/web/src/lib/utils.ts` exporting the `cn()` Tailwind class-merging utility (clsx + tailwind-merge)
    - _Requirements: 2.5_

- [x] 4. Backend skeleton — database and migrations
  - [x] 4.1 Create `apps/api/db.py` with the SQLite engine (`DATABASE_URL` from env, default `sqlite:///researchgraph.db`), `SessionLocal` factory, `get_session` dependency, and a connection event listener that runs `PRAGMA foreign_keys = ON`; all functions must have full type hints; use `uv run` to execute any Python tooling
    - _Requirements: 6.3_

  - [x] 4.2 Create all 12 SQLModel table definitions in `apps/api/models/`: `workspace.py` (Workspace), `node.py` (Node), `edge.py` (Edge), `group.py` (Group), `tag.py` (Tag + NodeTag), `note.py` (Note), `agent.py` (Agent), `agent_event.py` (AgentEvent), `claim.py` (Claim), `run.py` (Run), `fix.py` (Fix)
    - All IDs are `str` (UUID v4), all timestamps are `datetime` UTC; enforce all column types, NOT NULL constraints, foreign keys, and check constraints from the domain model; full type hints on every function; no use of `Any` without an explicit justification comment
    - _Requirements: 6.2, 6.4_

  - [x] 4.3 Configure Alembic at `apps/api/migrations/`; create initial migration `001_initial_schema.py` that creates all 12 tables in dependency order (no FK violations); run via `uv run alembic upgrade head`
    - _Requirements: 6.2, 6.5_

  - [x] 4.4 Create `apps/api/main.py` with the FastAPI app instance, `on_startup` hook that runs `alembic upgrade head` then `seed_demo_workspace`, and CORS middleware; include all routers (health, workspaces, ws, llm); all functions have full type hints; file is ruff-clean
    - _Requirements: 6.1, 6.6_

- [x] 5. Backend skeleton — health endpoint
  - [x] 5.1 Create `apps/api/routers/health.py` with `GET /health` returning `{"status": "ok"}` (HTTP 200); full type hints; ruff-clean
    - _Requirements: 6.1_

  - [x] 5.2 Write pytest integration test for `GET /health` (`apps/api/tests/test_health.py`)
    - Verify HTTP 200 and `{"status": "ok"}` body using `httpx.AsyncClient`
    - _Requirements: 6.1_

- [x] 6. Workspace CRUD API
  - [x] 6.1 Create `apps/api/services/workspace_service.py` implementing all six service functions with full type hints: `create_workspace`, `list_workspaces`, `get_workspace`, `get_or_create_demo_workspace`, `update_workspace`, `delete_workspace`
    - `update_workspace` MUST set `updated_at` to the current UTC time on every call
    - _Requirements: 7.1, 7.2, 7.3, 7.5, 7.6, 7.8_

  - [x] 6.2 Create `apps/api/routers/workspaces.py` with all six workspace routes; register `GET /api/workspaces/demo` BEFORE `GET /api/workspaces/{id}` to prevent route shadowing; use Pydantic schemas `WorkspaceCreate`, `WorkspaceUpdate`, `WorkspaceRead`; full type hints; ruff-clean
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

  - [x] 6.3 Write pytest unit tests for workspace service (`apps/api/tests/test_workspace_service.py`)
    - Use an in-memory SQLite database (`sqlite:///:memory:`); test create, list, get (found and not found), update, delete, and get-or-create-demo; cover the 404 negative case explicitly
    - _Requirements: 7.1, 7.3, 7.4, 7.6, 7.7, 7.8_

- [x] 7. Demo workspace seeding
  - [x] 7.1 Create `apps/api/services/seed_service.py` with `seed_demo_workspace(session)` that creates a workspace with `DEMO_WORKSPACE_ID = "00000000-0000-4000-8000-000000000001"` and name `"Paper reproduction: demo"` if no workspaces exist; function is a no-op when any workspace already exists; full type hints; ruff-clean
    - _Requirements: 10.1_

- [x] 8. LLM gateway
  - [x] 8.1 Create `apps/api/llm/gateway.py` with `ProviderConfig` dataclass; configure four providers (Groq, Gemini, OpenRouter, Ollama) reading credentials from env; implement `complete(messages, max_tokens, temperature)` with the failover loop (3 attempts per provider, rate-limit short-circuit, exponential backoff 1 s / 2 s), structured logging (no keys, no prompt content), and `NoProviderAvailableError`; implement `probe_provider` with 5 s timeout and `get_provider_status`; full type hints; ruff-clean
    - Ollama is always `enabled=True` (no key required); other providers are disabled when their env key is empty
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.7_

  - [x] 8.2 Create `apps/api/routers/llm.py` with `GET /api/llm/status` that calls `get_provider_status` concurrently and returns the JSON provider list; full type hints; ruff-clean
    - _Requirements: 9.5_

- [x] 9. Checkpoint — Ensure API tests pass and ruff is clean
  - Ensure all pytest tests pass, ruff reports no errors across `apps/api/`, and all API endpoints respond correctly. Ask the user if any questions arise.

- [x] 10. Zustand stores
  - [x] 10.1 Create `apps/web/src/store/workspace-store.ts` implementing `WorkspaceState` with the full interface from the design: `workspaceList`, `activeWorkspace`, `isLoading`, `error`, and all actions (`loadWorkspaceList`, `loadDemoWorkspace`, `setActiveWorkspace`, `createWorkspace`, `updateWorkspace`, `deleteWorkspace`)
    - On first load (no `activeWorkspaceId` in `localStorage`), call `GET /api/workspaces/demo` and persist the returned id; on subsequent loads restore from `localStorage`
    - _Requirements: 10.3, 10.4, 10.5_

  - [x] 10.2 Create `apps/web/src/store/ui-store.ts` implementing `UIState` with `theme`, `inspectorOpen`, `inspectorWidth` (default 360), `inspectorActiveTab`, `activeView`, `commandPaletteOpen`, `wsStatus`, and all actions
    - Use a Zustand `subscribe` side-effect to persist `inspectorOpen`, `inspectorWidth`, `inspectorActiveTab`, and `theme` to `localStorage` on every change
    - _Requirements: 3.5, 3.7, 3.8, 4.1, 4.2, 4.3_

- [x] 11. API client and WebSocket client
  - [x] 11.1 Create `apps/web/src/lib/api-client.ts` implementing the `ApiClient` interface with namespaced methods for `workspaces` (list, get, getDemo, create, update, delete) and `health` (get, llmStatus); all methods throw a typed `ApiError` on non-2xx responses; base URL is `/api`; strict TypeScript, no `any`
    - _Requirements: 7.1, 7.2, 7.3, 7.5, 7.6, 10.2_

  - [x] 11.2 Create `apps/web/src/lib/ws-client.ts` implementing `WorkspaceWebSocket` with `connect(workspaceId)`, `disconnect()`, and `onMessage(handler)` (returns unsubscribe); on `onopen` set `wsStatus = 'connected'`; on `onclose` set `wsStatus = 'disconnected'`; dispatch `test_event` messages to the UI; strict TypeScript, no `any`
    - _Requirements: 8.5_

- [x] 12. App shell components
  - [x] 12.1 Create `apps/web/src/components/EmptyState.tsx` with `{ message: string }` props; renders centered placeholder text; no emojis; sentence-case copy
    - _Requirements: 3.4, 3.10_

  - [x] 12.2 Create `apps/web/src/features/workspaces/WorkspaceSelector.tsx` and `WorkspaceCreateDialog.tsx`; selector shows active workspace name and a dropdown to switch or create workspaces; dialog is a shadcn Dialog with a name input; no emojis; sentence-case copy throughout
    - _Requirements: 10.5_

  - [x] 12.3 Create `apps/web/src/components/LeftRail.tsx` (56px fixed width) with icon-only NavIcon buttons using lucide-react icons at 16px / 1.5 stroke, aria-labels: "Workspaces", "Graph", "Agents", "Memory"; place `ThemeToggle` at the bottom; no emojis; shadows are not applied to the rail itself
    - _Requirements: 3.1, 4.1_

  - [x] 12.4 Create `apps/web/src/components/ThemeToggle.tsx` that cycles light → dark → system on each click; reads/writes `uiStore.theme`; updates `data-theme` on `<html>` and persists to `localStorage`; tracks `prefers-color-scheme` media query to auto-update when System is selected; uses a lucide-react icon (16px, 1.5 stroke); no emojis
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 12.5 Create `apps/web/src/components/ViewSwitcher.tsx` as a segmented control with Graph, Topic, List buttons; exactly one has `aria-pressed="true"` at all times; calls `uiStore.setActiveView` on click; uses sentence-case labels; no emojis; uses cobalt accent for the active state highlight
    - _Requirements: 3.9_

  - [x] 12.6 Create `apps/web/src/components/TopBar.tsx` rendering the active workspace name (from `workspaceStore`), `ViewSwitcher`, and a search trigger button that calls `uiStore.openCommandPalette`; all copy is sentence-case; no emojis; search trigger uses a lucide-react icon (16px, 1.5 stroke)
    - _Requirements: 3.2, 10.5_

  - [x] 12.7 Create `apps/web/src/components/ResizeHandle.tsx` using pointer events (pointerdown → pointermove → pointerup) to compute a new inspector width clamped to [200, 600] px; calls `onResize` prop on each move event; no visual shadow on the handle itself
    - _Requirements: 3.5_

  - [x] 12.8 Create `apps/web/src/features/inspector/InspectorPanel.tsx` with the `ResizeHandle` on its left edge and four shadcn `Tabs` (Details, Agents, Runs, Memory); each tab renders an `EmptyState` placeholder; collapsed state renders at `width: 0` with `overflow: hidden`; tab labels are sentence-case; no emojis; transitions use `var(--duration-normal)` ease-out and respect reduced-motion
    - _Requirements: 3.3, 3.4, 3.5, 3.6, 3.8_

  - [x] 12.9 Create `apps/web/src/features/search/CommandPalette.tsx` using cmdk `Command` inside a shadcn `Dialog` overlay; include the five built-in commands with sentence-case labels; singleton enforced by `commandPaletteOpen` flag; close on Escape with focus restoration; filter on input (cmdk handles this natively); no emojis; uses a lucide-react search icon (16px, 1.5 stroke); apply a shadow to the popover/dialog in accordance with the design system (shadows for popovers and menus only)
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [x] 12.10 Create `apps/web/src/components/AppShell.tsx` composing all shell components; register global `keydown` listener for Cmd/Ctrl+K; instantiate `WorkspaceWebSocket` in a `useEffect` on `activeWorkspace` change; wire store hydration on mount; display WebSocket status in the inspector or a status bar; show a persistent "No LLM provider available" indicator (sentence-case, no emoji) when `wsStatus` indicates all providers are down; no console errors under normal operation; full keyboard navigation with visible focus rings; WCAG AA contrast
    - _Requirements: 3.2, 3.6, 3.7, 3.11, 3.12, 5.1, 8.5, 9.6_

  - [x] 12.11 Create `apps/web/src/App.tsx` rendering `AppShell`; call `workspaceStore.loadDemoWorkspace` or `loadWorkspaceList` on mount based on `localStorage`; show full-page error state with retry if the initial workspace load fails; sentence-case copy; no emojis
    - _Requirements: 3.11, 10.3_

- [x] 13. WebSocket integration
  - [x] 13.1 Wire the WebSocket channel on the backend: create `apps/api/routers/ws.py` with the `connection_registry` dict, `add_connection`, `remove_connection`, and `broadcast` helpers; the WebSocket endpoint sends the `connected` message immediately and the `test_event` message after 1 second; full type hints; ruff-clean
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.6_

  - [x] 13.2 Write pytest integration test for the WebSocket endpoint (`apps/api/tests/test_ws.py`)
    - Use `starlette.testclient.TestClient`; verify `connected` message carries the workspace ID; verify `test_event` arrives; verify clean disconnect without an unhandled exception
    - _Requirements: 8.2, 8.3, 8.4_

- [x] 14. Final checkpoint — Ensure all tests pass
  - Run `uv run pytest` in `apps/api/` and `vitest --run` in `apps/web/`; ensure no ruff errors in `apps/api/` and no ESLint errors in `apps/web/`; verify the app shell renders without console errors under normal operation. Ask the user if any questions arise.

## Notes

- No auth, user accounts, deployment config, extra pages, or any other scope not listed above is included in this implementation plan.
- The demo workspace is seeded with the name `"Paper reproduction: demo"` and the deterministic UUID `00000000-0000-4000-8000-000000000001`.
- All backend commands use `uv run` or `uv sync`; the system Python is never used. `apps/api/.python-version` pins the interpreter to 3.12.
- The Vite proxy handles both REST (`/api` → `http://localhost:8000`) and WebSocket (`/ws` → `ws://localhost:8000`, `ws: true`) traffic; no CORS configuration is needed in development.
- Design system rules apply everywhere: no emojis, no gradients on surfaces, cobalt accent only, lucide-react icons at 16px/1.5 stroke, sentence-case copy, 120–180 ms ease-out transitions, shadows only on popovers / menus / dragged nodes, reduced-motion respected.
- Each task references specific requirements for traceability.
- Checkpoints ensure incremental validation at logical breaks.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "4.1", "4.2"] },
    { "id": 2, "tasks": ["2.2", "2.3", "4.3"] },
    { "id": 3, "tasks": ["3.1", "4.4"] },
    { "id": 4, "tasks": ["3.2", "5.1"] },
    { "id": 5, "tasks": ["5.2", "6.1", "7.1"] },
    { "id": 6, "tasks": ["6.2", "8.1"] },
    { "id": 7, "tasks": ["6.3", "8.2"] },
    { "id": 8, "tasks": ["9"] },
    { "id": 9, "tasks": ["10.1", "10.2", "11.1", "11.2"] },
    { "id": 10, "tasks": ["12.1", "12.2"] },
    { "id": 11, "tasks": ["12.3", "12.4", "12.5"] },
    { "id": 12, "tasks": ["12.6", "12.7"] },
    { "id": 13, "tasks": ["12.8", "12.9"] },
    { "id": 14, "tasks": ["12.10", "13.1"] },
    { "id": 15, "tasks": ["12.11", "13.2"] },
    { "id": 16, "tasks": ["14"] }
  ]
}
```
