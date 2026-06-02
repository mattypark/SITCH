// Claude-driven synthesis: raw Tavily hits -> structured one-page brief.
// Implementation lands on branch: feature/synthesis-agent
//
// Output shape (also documented in README):
//   {
//     summary: string,
//     key_companies: Array<{ name, stage, amount_raised_usd, lead_investors, source_urls }>,
//     market_trends: string[],
//     content_angles: string[],
//   }

export {};
