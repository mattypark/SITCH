import "dotenv/config";
import { searchStartupIntel } from "../src/tavily/search.js";

const query = process.argv.slice(2).join(" ") || "top Series A AI startups in healthcare 2025";

console.log(`[test-tavily] query: ${query}`);
const res = await searchStartupIntel(query);
console.log(`[test-tavily] hits: ${res.hits.length}, latency: ${res.latency_ms}ms`);
for (const h of res.hits) {
  console.log(`  - [${h.source_domain}] ${h.title}`);
  console.log(`    ${h.url}`);
}
