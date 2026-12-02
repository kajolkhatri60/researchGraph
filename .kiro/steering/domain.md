# Domain model (source of truth for data and API contracts)

All ids are UUID strings. All timestamps are ISO 8601 UTC. Storage: SQLite.

workspaces(id, name, created_at, updated_at)

nodes(id, workspace_id, type, title, url, preview, metadata_json, x, y, group_id,
      read_state[unread|reading|read], why_added, importance[low|medium|high], created_at)
  type in: paper, link, dataset, code, note, question, claim, run, result, fix

edges(id, workspace_id, source_id, target_id, kind[manual|suggested|derived],
      status[accepted|pending|rejected], label, created_by[user|agent_id], reason)

groups(id, workspace_id, title, color_token, kind[topic|source_type|custom])
tags(id, workspace_id, name, color_token)  node_tags(node_id, tag_id)
notes(id, node_id, body_markdown, created_at)

agents(id, name, role, status[active|retired], score, tries, successes,
       prompt_version, spawned_from_error_class, created_at, retired_at)

agent_events(id, workspace_id, agent_id, action, reason, source_ref, risk[low|high],
             status[proposed|approved|rejected|running|done|failed|paused],
             simulated bool, result_node_id, created_at, updated_at)

claims(id, node_id, paper_node_id, text, metric, reported_value, observed_value, gap,
       source_page, status[untested|reproduced|partial|failed], run_id)

runs(id, workspace_id, claim_id, repo_url, commit_sha, command, env_lock_json,
     fidelity[read_only|smoke_test|scaled_down|full], status[queued|running|succeeded|failed],
     metrics_json, log_path, duration_s, created_at)

fixes(id, error_fingerprint, error_class, error_sample, fix_action_json,
      success_count, fail_count, source_run_id, created_at)

## Rules
- Every run, result and fix is also a node on the canvas, linked to its experiment by an edge.
- Agent actions with risk=high (install packages, execute code, network) require status=approved
  before running.
- API is REST + one WebSocket channel per workspace for live agent events.
