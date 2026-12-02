# Project structure

/apps/web        React app (src/components, src/features, src/lib, src/store, src/styles)
/apps/api        FastAPI app (routers, models, services, agents, runner, memory, llm)
/demo            Pre-tested demo repos and seed workspace data
/docs            Failure Atlas, benchmark results, architecture notes
/.kiro           steering, specs, hooks

## Conventions
- Feature folders in web: canvas, inspector, agents, claims, search, workspaces, share.
- One router per resource in the API; services hold logic; routers stay thin.
- Names: components PascalCase, files kebab-case, API paths kebab-case plural.
- Commit after every completed spec task with a clear message.
