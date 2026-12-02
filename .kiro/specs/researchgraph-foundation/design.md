# Design Document

## Overview

The ResearchGraph Foundation is a full-stack monorepo with a React 18 + TypeScript frontend and a Python 3.12 + FastAPI backend. The two applications communicate over REST (proxied through Vite in development) and a per-workspace WebSocket channel. This document covers the architecture, component structure, data models, interface contracts, and error-handling strategy for the foundation layer. No canvas nodes, agents, runner, or document ingestion are in scope; every subsequent feature builds on top of what is defined here.

---

## Architecture

### Monorepo Layout

```
/
├── package.json              # root — dev:web / dev:api scripts
├── .env.example              # all secret keys, no values committed
├── apps/
│   ├── web/                  # React 18 + Vite frontend
│   │   ├── package.json
│   │   ├── vite.config.ts    # /api proxy → localhost:8000
│   │   ├── tailwind.config.ts
│   │   ├── src/
│   │   │   ├── components/   # shared primitives (shadcn wrappers)
│   │   │   ├── features/     # canvas | inspector | agents | claims
│   │   │   │                 # search | workspaces | share
│   │   │   ├── lib/          # api client, ws client, utils
│   │   │   ├── store/        # Zustand stores
│   │   │   └── styles/       # global CSS, design tokens
│   │   └── index.html
│   └── api/                  # FastAPI + SQLModel backend
│       ├── pyproject.toml    # Python 3.12 pinned via uv
│       ├── main.py           # FastAPI app, startup hook, CORS
│       ├── routers/          # workspaces.py | health.py | ws.py | llm.py
│       ├── services/         # workspace_service.py | seed_service.py
│       ├── models/           # SQLModel table definitions (12 tables)
│       ├── llm/
│       │   └── gateway.py    # ONLY file that makes LLM API calls
│       ├── migrations/       # Alembic env.py + versioned scripts
│       └── db.py             # engine, session factory, create_all
```

### Request Flow (Development)

```
Browser → Vite Dev Server (5173)
  /api/* → proxy → FastAPI (8000)   # REST
  /ws/*  → proxy → FastAPI (8000)   # WebSocket
```

In production the proxy is replaced by a reverse proxy (nginx/caddy). No CORS configuration is needed in development because all traffic is same-origin via the Vite proxy.

---

## Frontend Architecture

### Technology Stack

| Concern | Library | Version |
|---|---|---|
| Framework | React | 18 |
| Language | TypeScript | 5 (strict, no `any`) |
| Build | Vite | 5 |
| Styling | Tailwind CSS | 3 |
| Component primitives | shadcn/ui | latest |
| Canvas | @xyflow/react | latest |
| State | Zustand | 4 |
| Icons | lucide-react | latest (16px, 1.5 stroke) |
| Command palette | cmdk | latest |
| Animation | framer-motion | 11 (minimal) |

### Zustand Stores

#### `workspaceStore`

```typescript
interface WorkspaceState {
  workspaceList: Workspace[];
  activeWorkspace: Workspace | null;
  isLoading: boolean;
  error: string | null;
  // actions
  loadWorkspaceList: () => Promise<void>;
  loadDemoWorkspace: () => Promise<void>;
  setActiveWorkspace: (workspace: Workspace) => void;
  createWorkspace: (name: string) => Promise<Workspace>;
  updateWorkspace: (id: string, name: string) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;
}
```

On first load (no `localStorage` entry for `activeWorkspaceId`), the store calls `GET /api/workspaces/demo` and persists the returned id. On subsequent loads it restores from `localStorage` and skips the demo redirect.

#### `uiStore`

```typescript
interface UIState {
  theme: 'light' | 'dark' | 'system';
  inspectorOpen: boolean;
  inspectorWidth: number;         // default 360
  inspectorActiveTab: 'details' | 'agents' | 'runs' | 'memory';
  activeView: 'graph' | 'topic' | 'list';
  commandPaletteOpen: boolean;
  wsStatus: 'connecting' | 'connected' | 'disconnected';
  // actions
  setTheme: (t: UIState['theme']) => void;
  toggleInspector: () => void;
  setInspectorWidth: (w: number) => void;
  setInspectorTab: (t: UIState['inspectorActiveTab']) => void;
  setActiveView: (v: UIState['activeView']) => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
}
```

Inspector state (`inspectorOpen`, `inspectorWidth`, `inspectorActiveTab`) is persisted to `localStorage` on every change using a Zustand `subscribe` side-effect. Theme is also persisted to `localStorage` and applied to `<html data-theme="...">` before first paint (inline script in `index.html`).

### Theme Initialization (Before-First-Paint Script)

A small inline `<script>` in `index.html` runs before React mounts to prevent a flash of incorrect theme:

```typescript
// Structured Pseudocode
const stored = localStorage.getItem('theme')
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
const resolved = stored === 'dark' ? 'dark'
               : stored === 'light' ? 'light'
               : prefersDark ? 'dark' : 'light'
document.documentElement.setAttribute('data-theme', resolved)
```

### WebSocket Client (`apps/web/src/lib/ws-client.ts`)

```typescript
// Structured Pseudocode
class WorkspaceWebSocket {
  connect(workspaceId: string): void
    // creates WebSocket to /ws/{workspaceId}
    // on message: dispatches to uiStore / event handlers
    // on close: sets wsStatus = 'disconnected'
  disconnect(): void
  onMessage(handler: (event: WSEvent) => void): () => void  // returns unsubscribe
}
```

The client is instantiated once per active workspace in a React effect inside `AppShell`. It reconnects if the workspace changes.

### Feature Folders

| Folder | Contents |
|---|---|
| `workspaces/` | WorkspaceSelector, WorkspaceCreateDialog, useWorkspace hook |
| `inspector/` | InspectorPanel, InspectorTabs, tab content placeholders |
| `search/` | CommandPalette component, command registry |
| `canvas/` | Placeholder canvas view (empty state for this spec) |
| `agents/` | Placeholder agents tab content |
| `claims/` | Placeholder claims panel |
| `share/` | Placeholder share feature |

---

## Design System

### CSS Custom Properties

Defined in `apps/web/src/styles/tokens.css`:

```css
:root {
  /* Surfaces */
  --bg: #FAFAF9;
  --surface: #FFFFFF;
  --surface-2: #F4F4F2;
  --border: #E4E4E0;

  /* Text */
  --text: #1C1917;
  --text-muted: #6B6B66;

  /* Accent (cobalt — only accent color) */
  --accent: #1F4FD8;

  /* Status (muted) */
  --status-success: #1E7F5C;
  --status-warning: #B7791F;
  --status-danger: #B42318;

  /* Radius */
  --radius-control: 6px;
  --radius-card: 10px;
  --radius-panel: 14px;

  /* Spacing base */
  --space-unit: 4px;
}

[data-theme="dark"] {
  --bg: #0E0F11;
  --surface: #151719;
  --surface-2: #1B1E21;
  --border: #25282C;
  --text: #E8EAEC;
  --text-muted: #9A9FA5;
  --accent: #5B86F0;
  /* Status tokens remain the same in dark mode */
}
```

### Tailwind Configuration (`tailwind.config.ts`)

```typescript
// Structured Pseudocode
theme.extend.colors = {
  bg: 'var(--bg)',
  surface: 'var(--surface)',
  'surface-2': 'var(--surface-2)',
  border: 'var(--border)',
  text: 'var(--text)',
  'text-muted': 'var(--text-muted)',
  accent: 'var(--accent)',
  'status-success': 'var(--status-success)',
  'status-warning': 'var(--status-warning)',
  'status-danger': 'var(--status-danger)',
}
theme.extend.borderRadius = {
  control: 'var(--radius-control)',
  card: 'var(--radius-card)',
  panel: 'var(--radius-panel)',
}
```

### Typography

- **Inter** (variable font) loaded via `@fontsource/inter` for sizes 12/13/14/16/20/28, weights 400/500/600.
- **JetBrains Mono** loaded via `@fontsource/jetbrains-mono` for all code, IDs, and numeric metric displays.
- Tabular numbers (`font-variant-numeric: tabular-nums`) applied to any metric or ID display.

### Motion

```css
/* Applied globally; components use these durations */
:root {
  --duration-fast: 120ms;
  --duration-normal: 180ms;
  --easing: ease-out;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### shadcn/ui Components

The following components are installed and themed to use design token CSS variables rather than hardcoded colors:

`Button`, `Input`, `Tabs`, `Dialog`, `Tooltip`, `DropdownMenu`, `Badge`, `Skeleton`, `Command`

Each component's `className` defaults reference `bg-surface`, `border-border`, `text-text`, `text-text-muted`, and `accent` tokens. The shadcn `cn()` utility merges Tailwind classes.

---

## App Shell Layout

### Component Tree

```
AppShell
├── LeftRail (56px fixed)
│   ├── NavIcon (aria-label="Workspaces")
│   ├── NavIcon (aria-label="Graph")
│   ├── NavIcon (aria-label="Agents")
│   ├── NavIcon (aria-label="Memory")
│   └── ThemeToggle
├── TopBar
│   ├── WorkspaceName (plain text)
│   ├── ViewSwitcher (segmented: Graph | Topic | List)
│   └── SearchTrigger (opens CommandPalette on click / Cmd+K)
├── CenterArea (flex-1, min-w-0)
│   └── <active view or EmptyState />
├── InspectorPanel (resizable, collapsible)
│   ├── ResizeHandle (draggable left edge)
│   └── Tabs: Details | Agents | Runs | Memory
│       └── <tab content or EmptyState />
└── CommandPalette (portal overlay, cmdk)
```

### Inspector Resize

The `ResizeHandle` component listens to `pointerdown` → `pointermove` → `pointerup`. On each move event it computes a new width (clamped to `[200, 600]` px) and calls `uiStore.setInspectorWidth`. The store persists to `localStorage` on every change. When collapsed, `InspectorPanel` renders at `width: 0` with `overflow: hidden`; the `CenterArea` expands via flexbox.

### View Switcher

A pure presentational segmented control. Three buttons share a container with a highlight that tracks the active option. Only the active button has `aria-pressed="true"`. Clicking any button calls `uiStore.setActiveView`.

### Command Palette

Implemented with cmdk's `Command` component inside a Dialog overlay. The palette is a singleton: `uiStore.commandPaletteOpen` gates rendering; a second `Cmd+K` while open is a no-op (guarded in the keydown handler). Built-in commands:

| Command label | Action |
|---|---|
| Switch to Graph view | `setActiveView('graph')` |
| Switch to Topic view | `setActiveView('topic')` |
| Switch to List view | `setActiveView('list')` |
| Toggle Inspector | `toggleInspector()` |
| Toggle theme | cycles light → dark → system |

Filtering is handled by cmdk natively (case-insensitive substring match against item values).

---

## Backend Architecture

### Technology Stack

| Concern | Library |
|---|---|
| Framework | FastAPI |
| ORM / schema | SQLModel |
| Database | SQLite |
| Validation | Pydantic v2 |
| Migrations | Alembic |
| Environment | uv (Python 3.12 pinned) |
| Linting | ruff |

### Application Entry Point (`apps/api/main.py`)

```python
# Structured Pseudocode
app = FastAPI(title="ResearchGraph API")

# Startup
@app.on_event("startup")
async def on_startup():
    run_migrations()          # Alembic upgrade head
    await seed_demo_workspace()  # no-op if workspace already exists

# Routers (thin — logic lives in services)
app.include_router(health_router)      # /health, /api/llm/status
app.include_router(workspaces_router)  # /api/workspaces
app.include_router(ws_router)          # /ws/{workspace_id}
```

### Router Layout

| File | Routes |
|---|---|
| `routers/health.py` | `GET /health`, `GET /api/llm/status` |
| `routers/workspaces.py` | `POST /api/workspaces`, `GET /api/workspaces`, `GET /api/workspaces/demo`, `GET /api/workspaces/{id}`, `PATCH /api/workspaces/{id}`, `DELETE /api/workspaces/{id}` |
| `routers/ws.py` | `WebSocket /ws/{workspace_id}` |

**Ordering note:** `GET /api/workspaces/demo` must be registered before `GET /api/workspaces/{id}` so FastAPI's router does not interpret the literal `"demo"` as a UUID path parameter.

### Services

#### `workspace_service.py`

```python
# Structured Pseudocode
async def create_workspace(name: str, session: Session) -> Workspace
async def list_workspaces(session: Session) -> list[Workspace]
async def get_workspace(id: str, session: Session) -> Workspace | None
async def get_or_create_demo_workspace(session: Session) -> Workspace
async def update_workspace(id: str, name: str, session: Session) -> Workspace | None
async def delete_workspace(id: str, session: Session) -> bool
```

#### `seed_service.py`

```python
# Structured Pseudocode
DEMO_WORKSPACE_ID = "00000000-0000-4000-8000-000000000001"  # deterministic v4

async def seed_demo_workspace(session: Session) -> None:
    if count(workspaces) == 0:
        create_workspace(name="Demo Workspace", id=DEMO_WORKSPACE_ID)
```

### Database (`apps/api/db.py`)

```python
# Structured Pseudocode
DATABASE_URL = env("DATABASE_URL", default="sqlite:///researchgraph.db")
engine = create_engine(DATABASE_URL, echo=False)
SessionLocal = sessionmaker(engine)

def get_session() -> Generator[Session, None, None]:
    with SessionLocal() as session:
        yield session
```

SQLite foreign key enforcement is enabled per-connection via `PRAGMA foreign_keys = ON` in a connection event listener.

---

## Data Models

### SQLModel Table Definitions

All models live in `apps/api/models/`. Each is a `SQLModel` subclass with `table=True`. IDs are `str` (UUID v4), timestamps are `datetime` (UTC). The 12 tables map directly to the domain model.

#### Key Models for This Spec

```python
# Structured Pseudocode — apps/api/models/workspace.py
class Workspace(SQLModel, table=True):
    id: str = Field(primary_key=True, default_factory=lambda: str(uuid4()))
    name: str = Field(nullable=False)
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)
```

The remaining 11 tables (`nodes`, `edges`, `groups`, `tags`, `node_tags`, `notes`, `agents`, `agent_events`, `claims`, `runs`, `fixes`) are defined with all columns, constraints, and foreign keys from the domain model, but no CRUD endpoints are exposed in this spec.

### Pydantic Request / Response Schemas

```python
# Structured Pseudocode — apps/api/routers/workspaces.py
class WorkspaceCreate(BaseModel):
    name: str

class WorkspaceUpdate(BaseModel):
    name: str | None = None

class WorkspaceRead(BaseModel):
    id: str
    name: str
    created_at: datetime
    updated_at: datetime
```

---

## LLM Gateway

### Module: `apps/api/llm/gateway.py`

This is the **only** module in the codebase that makes direct LLM API calls.

### Provider Configuration

```python
# Structured Pseudocode
@dataclass
class ProviderConfig:
    name: str
    api_key: str | None
    base_url: str
    model: str
    enabled: bool  # False if api_key is None/empty

PROVIDERS: list[ProviderConfig] = [
    ProviderConfig("groq", GROQ_API_KEY, "https://api.groq.com/openai/v1", "llama3-8b-8192", ...),
    ProviderConfig("gemini", GEMINI_API_KEY, "https://generativelanguage.googleapis.com/v1beta/openai", "gemini-1.5-flash", ...),
    ProviderConfig("openrouter", OPENROUTER_API_KEY, "https://openrouter.ai/api/v1", "openai/gpt-4o-mini", ...),
    ProviderConfig("ollama", None, OLLAMA_BASE_URL or "http://localhost:11434/v1", "llama3", enabled=True),
]
```

### Failover Algorithm

```python
# Structured Pseudocode
async def complete(messages: list[dict], **kwargs) -> str:
    enabled_providers = [p for p in PROVIDERS if p.enabled]
    for provider in enabled_providers:
        for attempt in range(1, 4):  # max 3 attempts per provider
            try:
                log(provider.name, attempt, "attempting")
                response = await openai_compatible_call(provider, messages)
                log(provider.name, attempt, "success")
                return response.choices[0].message.content
            except RateLimitError:
                log(provider.name, attempt, "rate_limited")
                break  # skip to next provider immediately
            except (APIError, NetworkError) as e:
                log(provider.name, attempt, f"error: {type(e).__name__}")
                await asyncio.sleep(backoff(attempt))  # 1s, 2s exponential
    raise NoProviderAvailableError("All providers unreachable")
```

Logging: `log()` records provider name, model, attempt number, and outcome. API keys and prompt content are **never** logged.

### Status Probe

```python
# Structured Pseudocode
async def probe_provider(provider: ProviderConfig) -> bool:
    # Sends a minimal 1-token completion ("ping: respond with ok")
    # Returns True on success, False on any error
    # Timeout: 5s
```

`GET /api/llm/status` calls `probe_provider` for all enabled providers concurrently and returns:

```json
{
  "providers": [
    {"name": "groq", "reachable": true, "model": "llama3-8b-8192"},
    {"name": "ollama", "reachable": false, "model": "llama3"}
  ]
}
```

### Graceful Degradation

If `NoProviderAvailableError` is raised, the gateway returns a structured error object to callers. The frontend displays a status bar indicator reading "No LLM provider available" and continues rendering all non-LLM UI without error. All REST and WebSocket endpoints remain functional.

---

## WebSocket Channel

### Server (`apps/api/routers/ws.py`)

```python
# Structured Pseudocode
connection_registry: dict[str, set[WebSocket]] = {}  # workspace_id → set of connections

@app.websocket("/ws/{workspace_id}")
async def ws_endpoint(workspace_id: str, websocket: WebSocket):
    await websocket.accept()
    registry.add(workspace_id, websocket)
    try:
        await websocket.send_json({"type": "connected", "workspace_id": workspace_id})
        await asyncio.sleep(1)
        await websocket.send_json({
            "type": "test_event",
            "message": "WebSocket active",
            "workspace_id": workspace_id
        })
        async for message in websocket.iter_json():
            pass  # foundation spec: no inbound message handling needed
    except WebSocketDisconnect:
        pass
    finally:
        registry.remove(workspace_id, websocket)
```

### Client (`apps/web/src/lib/ws-client.ts`)

```typescript
// Structured Pseudocode
class WorkspaceWebSocket {
  private socket: WebSocket | null = null

  connect(workspaceId: string): void {
    const url = `ws://${location.host}/ws/${workspaceId}`
    this.socket = new WebSocket(url)
    this.socket.onopen = () => uiStore.getState().setWsStatus('connected')
    this.socket.onmessage = (e) => this.dispatch(JSON.parse(e.data))
    this.socket.onclose = () => uiStore.getState().setWsStatus('disconnected')
  }

  disconnect(): void { this.socket?.close() }

  private dispatch(event: WSEvent): void {
    // Routes events to appropriate store or handler
    // For 'test_event': displayed in Inspector status area
  }
}
```

---

## API Interface Contracts

### Workspace Endpoints

| Method | Path | Request | Response | Status |
|---|---|---|---|---|
| `POST` | `/api/workspaces` | `{name: string}` | `WorkspaceRead` | 201 |
| `GET` | `/api/workspaces` | — | `WorkspaceRead[]` | 200 |
| `GET` | `/api/workspaces/demo` | — | `WorkspaceRead` | 200 |
| `GET` | `/api/workspaces/{id}` | — | `WorkspaceRead` | 200 / 404 |
| `PATCH` | `/api/workspaces/{id}` | `{name?: string}` | `WorkspaceRead` | 200 / 404 |
| `DELETE` | `/api/workspaces/{id}` | — | — | 204 / 404 |

### Error Response Shape

```json
{ "detail": "Workspace not found" }
```

FastAPI's default `HTTPException` JSON format is used throughout.

### Health Endpoints

| Method | Path | Response |
|---|---|---|
| `GET` | `/health` | `{"status": "ok"}` |
| `GET` | `/api/llm/status` | `{"providers": [{name, reachable, model}]}` |

---

## Error Handling

### Frontend

| Scenario | Handling |
|---|---|
| `GET /api/workspaces/demo` fails on first load | Show full-page error state with retry button |
| Active workspace not found after restore | Clear `localStorage`, redirect to demo workspace |
| WebSocket disconnects | Show "disconnected" badge; attempt reconnect after 3 s |
| All LLM providers unreachable | Persistent status bar indicator; all non-LLM UI still renders |
| Any API request fails | Per-panel error state with message; never crashes the shell |

Every panel and list in the app shell has three states: loading (Skeleton), error (message + retry), and content. The shell itself never shows a blank white screen.

### Backend

| Scenario | Handling |
|---|---|
| Workspace not found | `HTTP 404` with `{"detail": "..."}` |
| Invalid request body | FastAPI/Pydantic validation → `HTTP 422` |
| DB constraint violation | Caught in service, re-raised as `HTTP 400` or `HTTP 422` |
| Migration already applied | Alembic skips silently |
| WebSocket disconnect | `WebSocketDisconnect` caught in `finally`; registry cleaned up |
| LLM provider error | Logged; failover attempted; `NoProviderAvailableError` returned to caller |
| All providers unreachable | `NoProviderAvailableError` surfaced; app continues to serve all other routes |

---

## Migrations

Alembic is configured at `apps/api/migrations/`. On startup, `main.py` runs `alembic upgrade head`. All 12 tables are created in the initial migration `001_initial_schema.py`. Each subsequent migration is additive; no destructive changes are made in this spec.

For development convenience, `SQLModel.metadata.create_all(engine)` can also be called directly (skips Alembic) but Alembic is the canonical path.

---

## Components and Interfaces

### Frontend Components

#### `AppShell`
- **Props:** none (reads from `uiStore` and `workspaceStore`)
- **Renders:** `LeftRail`, `TopBar`, `CenterArea`, `InspectorPanel`, `CommandPalette`
- **Side effects:** instantiates `WorkspaceWebSocket` on active workspace change; registers global `keydown` listener for Cmd/Ctrl+K

#### `LeftRail`
- **Props:** none
- **Width:** 56px fixed
- **Renders:** `NavIcon` buttons (aria-labeled), `ThemeToggle`

#### `TopBar`
- **Props:** none
- **Renders:** workspace name text, `ViewSwitcher`, `SearchTrigger` button

#### `ViewSwitcher`
- **Props:** `value: 'graph' | 'topic' | 'list'`, `onChange: (v) => void`
- **Behavior:** segmented control; exactly one option active at a time

#### `InspectorPanel`
- **Props:** none (reads from `uiStore`)
- **Renders:** `ResizeHandle`, `Tabs` with four tab panels
- **Emits:** `uiStore.setInspectorWidth`, `uiStore.setInspectorTab`, `uiStore.toggleInspector`

#### `ResizeHandle`
- **Props:** `onResize: (width: number) => void`
- **Behavior:** pointer events for drag; clamps width to [200, 600] px

#### `CommandPalette`
- **Props:** none (reads from `uiStore`)
- **Renders:** cmdk `Command` inside a Dialog overlay; singleton enforced by `commandPaletteOpen` flag

#### `ThemeToggle`
- **Props:** none (reads/writes `uiStore.theme`)
- **Renders:** icon button that cycles light → dark → system

#### `EmptyState`
- **Props:** `message: string`
- **Renders:** centered placeholder text for empty panels and views

### Backend Service Interfaces

#### `workspace_service`

```python
# Type signatures
async def create_workspace(name: str, session: Session) -> Workspace
async def list_workspaces(session: Session) -> list[Workspace]
async def get_workspace(id: str, session: Session) -> Workspace | None
async def get_or_create_demo_workspace(session: Session) -> Workspace
async def update_workspace(id: str, name: str | None, session: Session) -> Workspace | None
async def delete_workspace(id: str, session: Session) -> bool
```

#### `seed_service`

```python
async def seed_demo_workspace(session: Session) -> None
# No-op if any workspace already exists. Creates Demo Workspace with DEMO_WORKSPACE_ID.
```

#### `llm/gateway`

```python
async def complete(
    messages: list[dict[str, str]],
    max_tokens: int = 512,
    temperature: float = 0.7,
) -> str
# Raises NoProviderAvailableError if all providers fail.

async def get_provider_status() -> list[ProviderStatus]
# ProviderStatus: {name: str, reachable: bool, model: str}
```

#### WebSocket connection registry

```python
# Public interface used by ws router
async def add_connection(workspace_id: str, ws: WebSocket) -> None
async def remove_connection(workspace_id: str, ws: WebSocket) -> None
async def broadcast(workspace_id: str, payload: dict) -> None
```

### TypeScript API Client (`apps/web/src/lib/api-client.ts`)

```typescript
// Structured Pseudocode
interface ApiClient {
  workspaces: {
    list(): Promise<Workspace[]>
    get(id: string): Promise<Workspace>
    getDemo(): Promise<Workspace>
    create(name: string): Promise<Workspace>
    update(id: string, patch: { name?: string }): Promise<Workspace>
    delete(id: string): Promise<void>
  }
  health: {
    get(): Promise<{ status: string }>
    llmStatus(): Promise<{ providers: ProviderStatus[] }>
  }
}
```

All methods throw a typed `ApiError` on non-2xx responses. The base URL is `/api` (resolved through the Vite proxy in development).

---

## Testing Strategy

### Unit Tests (Python — pytest)

Located in `apps/api/tests/`.

- **`test_workspace_service.py`**: Tests for all service functions using an in-memory SQLite database (`:memory:`). Covers create, list, get, update, delete, and get-or-create-demo. Includes negative cases (missing ID → `None`).
- **`test_llm_gateway.py`**: Tests for the failover algorithm and retry logic using `unittest.mock` to replace the HTTP client. Verifies 3-attempts-per-provider behavior, rate-limit short-circuit, and `NoProviderAvailableError` after exhausting all providers.
- **`test_seed_service.py`**: Verifies that seed runs once on empty DB and is a no-op when workspaces already exist.

### Integration Tests (Python — pytest + httpx)

- **`test_workspace_router.py`**: Tests all six workspace endpoints end-to-end with `httpx.AsyncClient` and a test database. Covers happy paths, 404 responses, and schema shape.
- **`test_ws.py`**: Connects to the WebSocket endpoint using `starlette.testclient.TestClient` and verifies the `connected` and `test_event` messages.
- **`test_health.py`**: Verifies `GET /health` returns 200 and `{"status": "ok"}`.

### Frontend Tests (TypeScript — Vitest + Testing Library)

Located in `apps/web/src/`.

- **`uiStore.test.ts`**: Unit tests for `uiStore` — theme transitions, inspector open/close, width persistence round-trip, view switcher invariant.
- **`workspaceStore.test.ts`**: Unit tests for `workspaceStore` — first-visit demo workspace load, subsequent visit restoration from localStorage.
- **`CommandPalette.test.tsx`**: Tests filter correctness (case-insensitive) and idempotent open behavior.
- **`ViewSwitcher.test.tsx`**: Tests single-active invariant across all three options.
- **`tokens.test.ts`**: Parses `tokens.css` and verifies all token values match the design spec.

### Property-Based Tests

For properties involving input variation (e.g., inspector width round-trip, theme persistence, command filter correctness), property-based tests are written using `hypothesis` (Python) and `fast-check` (TypeScript) with a minimum of 100 iterations per property.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Design token round-trip (light mode)

*For any* design token name from the defined light-mode set (`--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--accent`, `--status-success`, `--status-warning`, `--status-danger`), the CSS custom property defined on `:root` in `tokens.css` SHALL equal the value specified in Requirement 2.1.

**Validates: Requirements 2.1**

### Property 2: Design token round-trip (dark mode)

*For any* design token name from the defined dark-mode set (`--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--accent`), the CSS custom property defined on `[data-theme="dark"]` in `tokens.css` SHALL equal the value specified in Requirement 2.2.

**Validates: Requirements 2.2**

### Property 3: Inspector state persistence round-trip

*For any* valid inspector state (open/closed boolean, active tab from {details, agents, runs, memory}, width in [200, 600] px), serializing that state to `localStorage` and then deserializing it SHALL produce a state equal to the original.

**Validates: Requirements 3.5, 3.8**

### Property 4: View switcher single-active invariant

*For any* view selection from {graph, topic, list}, exactly one option in the segmented control SHALL have `aria-pressed="true"`; the other two SHALL have `aria-pressed="false"`.

**Validates: Requirements 3.9**

### Property 5: Theme persistence and application

*For any* theme selection from {light, dark}, setting the theme SHALL (a) write that value to `localStorage` under the theme key, and (b) set `data-theme` on `<html>` to the matching value. Reading `localStorage` after the action SHALL return the same value that was set.

**Validates: Requirements 4.2, 4.3, 4.5**

### Property 6: System theme follows OS preference

*For any* simulated OS color-scheme preference value from {dark, light}, selecting the System theme option SHALL apply `data-theme="dark"` when the preference is dark and `data-theme="light"` otherwise.

**Validates: Requirements 4.4**

### Property 7: Command palette filter correctness

*For any* filter string typed into the Command Palette input, every visible command item in the results list SHALL have a label that contains the filter string (case-insensitive); no item whose label does not contain the string SHALL be visible.

**Validates: Requirements 5.5**

### Property 8: Command palette idempotence

*For any* number of repeated Cmd/Ctrl+K presses while the Command Palette is already open, the number of mounted Command Palette overlay instances SHALL remain exactly one.

**Validates: Requirements 5.7**

### Property 9: Workspace CRUD round-trip

*For any* workspace name string, creating a workspace via `POST /api/workspaces` and then retrieving it via `GET /api/workspaces/{id}` SHALL return a workspace whose `name` equals the original name, whose `id` is a valid UUID v4 string, and whose `created_at` and `updated_at` are valid ISO 8601 UTC timestamps.

**Validates: Requirements 7.1, 7.3, 7.8**

### Property 10: Non-existent workspace returns 404

*For any* UUID string that was not returned by a prior successful `POST /api/workspaces` call, a `GET /api/workspaces/{id}` request using that UUID SHALL return HTTP 404.

**Validates: Requirements 7.4**

### Property 11: WebSocket connected message contains workspace ID

*For any* `workspace_id` string used to open a WebSocket connection to `/ws/{workspace_id}`, the first JSON message received by the client SHALL have `type == "connected"` and `workspace_id` equal to the value used to open the connection.

**Validates: Requirements 8.2**

### Property 12: LLM gateway failover sequence

*For any* number N of leading providers in the failover list that are configured to fail (mocked), the gateway SHALL attempt each of those N providers (up to 3 times each) before attempting provider N+1, and SHALL not skip any provider in the sequence.

**Validates: Requirements 9.3, 9.7**

### Property 13: Active workspace persistence round-trip

*For any* workspace ID stored in `localStorage` under the active-workspace key, loading the Web App SHALL set the active workspace to that ID without redirecting to the Demo Workspace.

**Validates: Requirements 10.4**
