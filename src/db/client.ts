// Postgres client + schema bootstrap.
// Implementation lands on branch: feature/orchestrator (or its own micro-branch).
//
// Tables:
//   sessions(id, query, caller_addr, tx_hash, amount_usdc, started_at, ended_at, latency_ms)
//   briefs(id, session_id, brief jsonb, sources jsonb, created_at)
//
// Use pg pool. Migrations idempotent on boot.

export {};
