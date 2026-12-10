/**
 * Ask Álvaro — chat endpoint.
 *
 * Firebase Function v2 (onRequest) con:
 *  - Agente Gemini (tool calling) con streaming SSE al cliente
 *  - Rate limiting best-effort por IP + tope diario global (en memoria)
 *  - CORS restringido a los orígenes del portfolio
 *  - GEMINI_API_KEY vía Secret Manager (nunca en el bundle)
 */
import { GoogleGenAI, type Content, type Part } from "@google/genai";
import { defineSecret } from "firebase-functions/params";
import { onRequest } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";
import { buildSystemPrompt } from "./prompt";
import { buildFunctionResponses, TOOL_DECLARATIONS } from "./tools";

const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");

const MODEL = "gemini-2.5-flash";
const MAX_MESSAGE_LENGTH = 1000;
const MAX_AGENT_TURNS = 4;
const RATE_PER_HOUR = 30;
const GLOBAL_DAILY_CAP = 1000;

const ALLOWED_ORIGINS = new Set([
  "https://ask-alvaro.web.app",
  "https://ask-alvaro--alvaro-olmedo.web.app",
  "https://alvarolmedo.com",
  "https://alvaro-olmedo.web.app",
  "http://localhost:5173",
  "http://localhost:5174",
]);

/* ── Rate limiting (best-effort, in-memory per instance) ── */
const hitsByIp = new Map<string, { count: number; windowStart: number }>();
let dailyCount = 0;
let dailyWindowStart = Date.now();

function rateLimitOk(ip: string): boolean {
  const now = Date.now();

  // Reset global daily window
  if (now - dailyWindowStart > 24 * 60 * 60 * 1000) {
    dailyCount = 0;
    dailyWindowStart = now;
  }
  if (dailyCount >= GLOBAL_DAILY_CAP) return false;

  const entry = hitsByIp.get(ip);
  if (!entry || now - entry.windowStart > 60 * 60 * 1000) {
    hitsByIp.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_PER_HOUR) return false;

  entry.count += 1;
  dailyCount += 1;
  return true;
}

/* ── SSE helpers ── */
type SseEvent =
  | { type: "token"; text: string }
  | { type: "tool"; name: string }
  | { type: "done" }
  | { type: "error"; message: string };

function sendSse(res: import("express").Response, event: SseEvent): void {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

/* ── Agent loop with streaming ── */
async function runAgent(
  ai: GoogleGenAI,
  message: string,
  lang: "es" | "en",
  res: import("express").Response,
): Promise<void> {
  const systemInstruction = buildSystemPrompt(lang);
  const contents: Content[] = [{ role: "user", parts: [{ text: message }] }];

  for (let turn = 0; turn < MAX_AGENT_TURNS; turn += 1) {
    const stream = await ai.models.generateContentStream({
      model: MODEL,
      contents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      },
    });

    const modelParts: Part[] = [];
    let sawToolCall = false;

    for await (const chunk of stream) {
      const parts = chunk.candidates?.[0]?.content?.parts ?? [];
      for (const part of parts) {
        if (part.text) {
          sendSse(res, { type: "token", text: part.text });
        }
        if (part.functionCall) {
          sawToolCall = true;
          modelParts.push(part);
        }
      }
    }

    if (!sawToolCall) return;

    // Feed tool results back and continue the conversation
    sendSse(res, {
      type: "tool",
      name: modelParts
        .map((p) => p.functionCall?.name)
        .filter(Boolean)
        .join(", "),
    });
    contents.push({ role: "model", parts: modelParts });
    contents.push({ role: "user", parts: buildFunctionResponses(modelParts) });
  }
}

/* ── HTTP endpoint ── */
export const askAlvaroChat = onRequest(
  {
    secrets: [GEMINI_API_KEY],
    region: "us-central1",
    memory: "256MiB",
    timeoutSeconds: 60,
    cors: true,
  },
  async (req, res) => {
    // CORS: restrict to known origins (cors:true above is a permissive
    // fallback for preflight; we still enforce the origin on responses)
    const origin = req.headers.origin;
    if (typeof origin === "string" && ALLOWED_ORIGINS.has(origin)) {
      res.set("Access-Control-Allow-Origin", origin);
      res.set("Vary", "Origin");
    }

    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    if (req.method !== "POST") {
      res.status(405).json({ error: "method_not_allowed" });
      return;
    }

    const ip =
      (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ??
      req.ip ??
      "unknown";

    if (!rateLimitOk(ip)) {
      res.status(429).json({ error: "rate_limited" });
      return;
    }

    const body = req.body as { message?: unknown; lang?: unknown };
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const lang: "es" | "en" = body.lang === "en" ? "en" : "es";

    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      res.status(400).json({ error: "invalid_message" });
      return;
    }

    const apiKey = GEMINI_API_KEY.value();
    if (!apiKey) {
      logger.error("GEMINI_API_KEY secret is not set");
      res.status(503).json({ error: "assistant_not_configured" });
      return;
    }

    // SSE headers
    res.set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();

    try {
      const ai = new GoogleGenAI({ apiKey });
      await runAgent(ai, message, lang, res);
      sendSse(res, { type: "done" });
    } catch (err) {
      logger.error("agent_error", err);
      sendSse(res, {
        type: "error",
        message:
          lang === "es"
            ? "El asistente no está disponible en este momento. Inténtalo de nuevo en unos instantes."
            : "The assistant is unavailable right now. Please try again in a moment.",
      });
    } finally {
      res.end();
    }
  },
);