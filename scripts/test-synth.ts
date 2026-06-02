import "dotenv/config";
import { searchStartupIntel } from "../src/tavily/search.js";
import { synthesizeBrief } from "../src/synthesis/brief.js";

const query = process.argv.slice(2).join(" ") || "top Series A AI startups in healthcare 2025";

console.log(`[test-synth] query: ${query}`);
console.log(`[test-synth] searching...`);
const search = await searchStartupIntel(query);
console.log(`[test-synth] ${search.hits.length} hits in ${search.latency_ms}ms`);

console.log(`[test-synth] synthesizing...`);
const synth = await synthesizeBrief(query, search.hits);
console.log(`[test-synth] provider=${synth.provider} model=${synth.model} ${synth.latency_ms}ms\n`);

console.log("--- BRIEF ---");
console.log(JSON.stringify(synth.brief, null, 2));
