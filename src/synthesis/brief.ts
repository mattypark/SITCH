import { AzureOpenAI, OpenAI } from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import { z } from "zod";
import type { Hit } from "../tavily/search.js";

export const BriefSchema = z.object({
  summary: z.string().describe("2-4 sentence executive summary of the landscape."),
  key_companies: z
    .array(
      z.object({
        name: z.string(),
        stage: z.string().nullable().describe("e.g. Seed, Series A, Series B; null if unknown."),
        amount_raised_usd: z.number().nullable().describe("Most recent round, USD; null if unknown."),
        lead_investors: z.array(z.string()),
        source_urls: z.array(z.string()).describe("URLs from SOURCES that mention this company."),
      }),
    )
    .max(8)
    .describe("Up to 8 most relevant companies."),
  market_trends: z.array(z.string()).max(6).describe("Tight one-liners. Up to 6."),
  content_angles: z
    .array(z.string())
    .max(5)
    .describe("Story / pitch angles a founder or marketer could use. Up to 5."),
});

export type Brief = z.infer<typeof BriefSchema>;

export type SynthesisResult = {
  brief: Brief;
  model: string;
  provider: "azure" | "openai";
  latency_ms: number;
  source_urls: string[];
};

const SYSTEM_PROMPT = `You are a venture intelligence analyst. Given a user query and a list of web SOURCES,
produce a structured brief.

Rules:
- Use ONLY information present in the SOURCES. Do not invent numbers or investors.
- If a field is not present in the SOURCES, leave it null or empty.
- source_urls on each company must be a subset of the SOURCE urls provided.
- Keep summary tight: 2-4 sentences.
- Prefer recent funding rounds. Skip outdated stuff.`;

type Provider = "azure" | "openai";

function makeClient(): { client: OpenAI; model: string; provider: Provider } {
  const azureEndpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const azureKey = process.env.AZURE_OPENAI_API_KEY;
  const azureDeployment = process.env.AZURE_OPENAI_DEPLOYMENT;
  const azureApiVersion = process.env.AZURE_OPENAI_API_VERSION ?? "2024-10-21";

  if (azureEndpoint && azureKey && azureDeployment) {
    const client = new AzureOpenAI({
      endpoint: azureEndpoint,
      apiKey: azureKey,
      deployment: azureDeployment,
      apiVersion: azureApiVersion,
    });
    return { client, model: azureDeployment, provider: "azure" };
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) {
    throw new Error(
      "No LLM credentials. Set AZURE_OPENAI_ENDPOINT + AZURE_OPENAI_API_KEY + AZURE_OPENAI_DEPLOYMENT, or OPENAI_API_KEY.",
    );
  }
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  return { client: new OpenAI({ apiKey: openaiKey }), model, provider: "openai" };
}

function formatSources(hits: Hit[]): string {
  return hits
    .map(
      (h, i) =>
        `[${i + 1}] ${h.title}\n  url: ${h.url}\n  domain: ${h.source_domain}\n  published: ${h.published_at ?? "unknown"}\n  snippet: ${h.snippet}`,
    )
    .join("\n\n");
}

export async function synthesizeBrief(query: string, hits: Hit[]): Promise<SynthesisResult> {
  const started = Date.now();
  const { client, model, provider } = makeClient();
  const sources = formatSources(hits);

  const completion = await client.beta.chat.completions.parse({
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `QUERY: ${query}\n\nSOURCES:\n${sources}` },
    ],
    response_format: zodResponseFormat(BriefSchema, "brief"),
    temperature: 0.2,
  });

  const brief = completion.choices[0]?.message.parsed;
  if (!brief) {
    throw new Error("LLM returned no parsed brief");
  }

  return {
    brief,
    model,
    provider,
    latency_ms: Date.now() - started,
    source_urls: hits.map((h) => h.url),
  };
}
