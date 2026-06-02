import { tavily, type TavilyClient } from "@tavily/core";

export type Hit = {
  url: string;
  title: string;
  snippet: string;
  source_domain: string;
  published_at: string | null;
  score: number;
};

export type SearchResult = {
  query: string;
  hits: Hit[];
  latency_ms: number;
  raw_count: number;
};

const STARTUP_DOMAINS = [
  "crunchbase.com",
  "techcrunch.com",
  "sec.gov",
  "linkedin.com",
  "news.ycombinator.com",
  "ycombinator.com",
  "pitchbook.com",
  "wsj.com",
  "bloomberg.com",
  "axios.com",
  "theinformation.com",
  "forbes.com",
  "reuters.com",
];

let _client: TavilyClient | null = null;

function client(): TavilyClient {
  if (_client) return _client;
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    throw new Error("TAVILY_API_KEY missing from env");
  }
  _client = tavily({ apiKey });
  return _client;
}

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}

/**
 * Multi-source startup intelligence search.
 *
 * Strategy: one Tavily "advanced" search biased to startup data domains.
 * If domain-biased pass returns thin results (< 5 hits), fall back to a
 * broad pass with no domain filter so we don't ship an empty brief.
 */
export async function searchStartupIntel(query: string): Promise<SearchResult> {
  const started = Date.now();
  const t = client();

  const biased = await t.search(query, {
    searchDepth: "advanced",
    maxResults: 10,
    includeDomains: STARTUP_DOMAINS,
    includeAnswer: false,
  });

  const raw = [...(biased.results ?? [])];

  if (raw.length < 5) {
    const broad = await t.search(query, {
      searchDepth: "advanced",
      maxResults: 10,
      includeAnswer: false,
    });
    const seen = new Set(raw.map((r) => r.url));
    for (const r of broad.results ?? []) {
      if (!seen.has(r.url)) raw.push(r);
    }
  }

  const hits: Hit[] = raw.map((r) => ({
    url: r.url,
    title: r.title ?? "",
    snippet: (r.content ?? "").slice(0, 600),
    source_domain: domainOf(r.url),
    published_at: r.publishedDate ?? null,
    score: r.score ?? 0,
  }));

  return {
    query,
    hits,
    latency_ms: Date.now() - started,
    raw_count: raw.length,
  };
}
