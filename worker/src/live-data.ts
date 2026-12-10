/**
 * Ask Álvaro — live knowledge from the portfolio.
 *
 * The portfolio build exports its public data to `public/ai-data.json`
 * (see the portfolio repo, scripts/export-ai-data.mjs). Fetching it here
 * keeps the assistant in sync automatically: publish the portfolio and the
 * agent answers with fresh data, no manual knowledge sync.
 *
 * Cache policy: in-memory TTL with stale-while-error — if the fetch fails
 * the last good payload is kept, and the bundled knowledge.ts remains the
 * ultimate fallback (caller decides when `null` comes back).
 */
import type { KnowledgeProject } from "./knowledge";

export interface LiveSkills {
  core: string[];
  groups: Array<{ group: { es: string; en: string }; items: string[] }>;
  exploring: string[];
}

export interface LiveKnowledge {
  generatedAt?: string;
  projects: KnowledgeProject[];
  experience: Array<{ company: string; period?: string }>;
  skills: LiveSkills;
  services: Array<{ title: { es: string; en: string }; featured: boolean }>;
  profile: {
    bio?: { es: string; en: string };
    availability?: { es: string; en: string };
  };
}

export const LIVE_DATA_URL = "https://alvarolmedo.com/ai-data.json";
const TTL_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4000;

let cacheAt = 0;
let cached: LiveKnowledge | null = null;

export async function fetchLiveKnowledge(
  url: string = LIVE_DATA_URL,
): Promise<LiveKnowledge | null> {
  const now = Date.now();
  if (now - cacheAt < TTL_MS) return cached;
  cacheAt = now;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) throw new Error(`http_${res.status}`);
    const data = (await res.json()) as LiveKnowledge;
    if (!Array.isArray(data.projects) || !data.skills) throw new Error("invalid_payload");
    cached = data;
    console.log(
      "live_knowledge_loaded",
      `projects=${data.projects.length}`,
      data.generatedAt ?? "",
    );
  } catch (err) {
    // Stale-while-error: keep serving the last good payload if we have one.
    console.error(
      "live_knowledge_error",
      err,
      cached ? "(serving stale cache)" : "(baseline fallback)",
    );
  }
  return cached;
}