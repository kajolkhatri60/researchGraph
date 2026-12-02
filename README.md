# ResearchGraph

A visual research workspace where a researcher and a team of AI agents work together on one canvas.

Loop: Collect → Organize → Understand → Experiment → Learn → Share.

---

## Run locally

### Prerequisites

- **Node.js** 20+ and **npm** (for the web app)
- **[uv](https://docs.astral.sh/uv/)** (for the Python backend — manages Python 3.12 automatically via `.python-version`)

### Setup

```bash
# 1. Copy the example environment file and fill in your keys
cp .env.example .env
```

Open `.env` and add any LLM provider keys you have (all are optional — the app works without them and shows a status indicator when no provider is reachable).

### Install backend dependencies

```bash
# uv reads apps/api/pyproject.toml and pins Python 3.12 via apps/api/.python-version
uv sync --directory apps/api
```

> uv manages Python 3.12 exclusively via the `.python-version` file. Never invoke the system Python for backend work.

### Start the web app

```bash
npm run dev:web
# Serves the React frontend at http://localhost:5173
```

### Start the API

```bash
npm run dev:api
# Serves the FastAPI backend at http://localhost:8000
# Runs database migrations on startup and seeds a demo workspace
```

Both dev commands are run from the **repository root**. The web app proxies all `/api/*` and `/ws/*` traffic to `http://localhost:8000`, so no CORS configuration is needed in development.

---

## Project structure

```
/
├── package.json          # root dev:web / dev:api scripts
├── .env.example          # all required env vars, no secrets
├── apps/
│   ├── web/              # React 18 + TypeScript + Vite frontend
│   └── api/              # Python 3.12 + FastAPI + SQLite backend
├── demo/                 # pre-tested demo repos and seed data
└── docs/                 # architecture notes, failure atlas
```

---

Status: work in progress for NavUtkarsh x Leo Hackathon 2026.
