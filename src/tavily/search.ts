// Tavily multi-source search wrapper.
// Implementation lands on branch: feature/tavily-search
//
// Responsibilities:
//  - Take a natural-language query.
//  - Fan out to Tavily with include_domains biased to:
//      crunchbase.com, techcrunch.com, sec.gov, linkedin.com,
//      news.ycombinator.com, pitchbook.com (public pages), wsj.com.
//  - Return normalized hits: { url, title, snippet, source_domain, published_at }.

export {};
