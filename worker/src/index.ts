/**
 * Ask Álvaro — Cloudflare Worker backend.
 *
 *  - POST /chat  → agente Gemini (tool calling) con streaming SSE al cliente
 *  - GET  /      → health/info JSON
 *  - Rate limiting best-effort por IP + tope diario global (en memoria)
 *  - CORS restringido a los orígenes del portfolio
 *  - GEMINI_API_KEY vía `wrangler secret put` (nunca en el bundle)
 */
import { streamGenerate, type GeminiContent, type GeminiPart } from "./gemini";
import { fetchLiveKnowledge, type LiveKnowledge } from "./live-data";
import { buildSystemPrompt } from "./prompt";
import { executeTool, TOOL_DECLARATIONS } from "./tools";

const MODEL = "gemini-3.5-flash-lite";
const MAX_MESSAGE_LENGTH = 1000;
const MAX_AGENT_TURNS = 4;
const RATE_PER_HOUR = 30;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const GLOBAL_DAILY_CAP = 1000;

const ALLOWED_ORIGINS = new Set([
  "https://ask-alvaro.web.app",
  "https://ask-alvaro--alvaro-olmedo.web.app",
  "https://alvarolmedo.com",
  "https://alvaro-olmedo.web.app",
  "http://localhost:5173",
  "http://localhost:5174",
]);

interface Env {
  GEMINI_API_KEY: string;
  /** Optional override of the portfolio ai-data.json URL (testing). */
  AI_DATA_URL?: string;
}

/* ── Rate limiting (best-effort, in-memory per isolate) ── */
const hitsByIp = new Map<string, { count: number; windowStart: number }>();
let dailyCount = 0;
let dailyWindowStart = Date.now();
let lastPurgeAt = Date.now();

/** Evict IPs whose window expired so the map can't grow unbounded. */
function purgeExpiredIps(now: number): void {
  if (now - lastPurgeAt < RATE_WINDOW_MS) return;
  lastPurgeAt = now;
  for (const [ip, entry] of hitsByIp) {
    if (now - entry.windowStart > RATE_WINDOW_MS) hitsByIp.delete(ip);
  }
}

function rateLimitOk(ip: string): boolean {
  const now = Date.now();
  purgeExpiredIps(now);

  if (now - dailyWindowStart > 24 * 60 * 60 * 1000) {
    dailyCount = 0;
    dailyWindowStart = now;
  }
  if (dailyCount >= GLOBAL_DAILY_CAP) return false;

  const entry = hitsByIp.get(ip);
  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    hitsByIp.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_PER_HOUR) return false;

  entry.count += 1;
  dailyCount += 1;
  return true;
}

/* ── CORS ── */
function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers.Vary = "Origin";
  }
  return headers;
}

/* ── SSE event type ── */
type SseEvent =
  | { type: "token"; text: string }
  | { type: "tool"; name: string }
  | { type: "done" }
  | { type: "error"; message: string };

/* ── Agent loop with streaming ── */
async function runAgent(
  apiKey: string,
  message: string,
  lang: "es" | "en",
  send: (event: SseEvent) => void,
  signal: AbortSignal,
  live: LiveKnowledge | null,
): Promise<void> {
  const systemInstruction = buildSystemPrompt(lang);
  const contents: GeminiContent[] = [{ role: "user", parts: [{ text: message }] }];
  const tools = [{ functionDeclarations: TOOL_DECLARATIONS }];

  for (let turn = 0; turn < MAX_AGENT_TURNS; turn += 1) {
    const modelParts: GeminiPart[] = [];
    let sawToolCall = false;

    for await (const chunk of streamGenerate({
      apiKey,
      model: MODEL,
      systemInstruction,
      contents,
      tools,
      signal,
    })) {
      for (const part of chunk.parts) {
        if (part.text) send({ type: "token", text: part.text });
        if (part.functionCall) {
          sawToolCall = true;
          modelParts.push(part);
        }
      }
    }

    if (!sawToolCall) return;

    // Feed tool results back and continue the conversation
    send({
      type: "tool",
      name: modelParts
        .map((p) => p.functionCall?.name)
        .filter(Boolean)
        .join(", "),
    });

    contents.push({ role: "model", parts: modelParts });
    contents.push({
      role: "user",
      parts: modelParts
        .filter((p) => p.functionCall)
        .map((p) => ({
          functionResponse: {
            name: p.functionCall?.name ?? "unknown",
            response: executeTool(
              p.functionCall?.name ?? "unknown",
              (p.functionCall?.args ?? {}) as Record<string, unknown>,
              live,
            ),
          },
        })),
    });
  }
}

/* ── Fetch handler ── */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method === "GET") {
      if (url.pathname !== "/") {
        return new Response(JSON.stringify({ error: "not_found" }), {
          status: 404,
          headers: { ...cors, "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({ ok: true, service: "ask-alvaro-api", model: MODEL }),
        { headers: { ...cors, "Content-Type": "application/json" } },
      );
    }

    if (request.method !== "POST" || url.pathname !== "/chat") {
      return new Response(JSON.stringify({ error: "not_found" }), {
        status: 404,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const ip =
      request.headers.get("CF-Connecting-IP") ??
      request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ??
      "unknown";

    if (!rateLimitOk(ip)) {
      return new Response(JSON.stringify({ error: "rate_limited" }), {
        status: 429,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    let body: { message?: unknown; lang?: unknown };
    try {
      body = (await request.json()) as { message?: unknown; lang?: unknown };
    } catch {
      return new Response(JSON.stringify({ error: "invalid_json" }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    const lang: "es" | "en" = body.lang === "en" ? "en" : "es";

    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      return new Response(JSON.stringify({ error: "invalid_message" }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "assistant_not_configured" }), {
        status: 503,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    // Live portfolio data (ai-data.json); falls back to bundled knowledge.
    const live = await fetchLiveKnowledge(env.AI_DATA_URL);

    // SSE stream to the client
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: SseEvent) =>
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));

        try {
          await runAgent(apiKey, message, lang, send, request.signal, live);
          send({ type: "done" });
        } catch (err) {
          console.error("agent_error", err);
          const msg =
            lang === "es"
              ? "El asistente no está disponible en este momento. Inténtalo de nuevo en unos instantes."
              : "The assistant is unavailable right now. Please try again in a moment.";
          try {
            send({ type: "error", message: msg });
          } catch {
            // stream already closed (client disconnect)
          }
        }
        try {
          controller.close();
        } catch {
          // already closed
        }
      },
    });

    return new Response(stream, {
      headers: {
        ...cors,
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-store",
        "X-Accel-Buffering": "no",
      },
    });
  },
};