// Pipeline glue: query -> tavily search -> claude synthesis -> brief.
// Implementation lands on branch: feature/orchestrator
//
// Steps:
//   1. Log query to Postgres (sessions table).
//   2. Call tavily/search.ts -> normalized hits.
//   3. Call synthesis/brief.ts -> structured brief.
//   4. Persist brief to Postgres (briefs table) for cache + audit.
//   5. Return { brief, sources, latency_ms, payment_meta }.

export {};
