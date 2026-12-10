/**
 * Ask Álvaro — minimal Gemini REST client (fetch + SSE).
 *
 * Zero dependencies: talks directly to generativelanguage.googleapis.com
 * with the `x-goog-api-key` header. Works on any runtime with fetch
 * (Cloudflare Workers, Node, Deno).
 */

export interface GeminiPart {
  text?: string;
  functionCall?: {
    name?: string;
    args?: Record<string, unknown>;
  };
  functionResponse?: {
    name: string;
    response: Record<string, unknown>;
  };
}

export interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}

export interface StreamChunk {
  parts: GeminiPart[];
}

export interface StreamOptions {
  apiKey: string;
  model: string;
  systemInstruction: string;
  contents: GeminiContent[];
  tools?: Array<{ functionDeclarations: unknown[] }>;
  signal?: AbortSignal;
}

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Streams `streamGenerateContent?alt=sse` and yields each chunk's parts.
 * Throws on non-2xx or malformed streams.
 */
export async function* streamGenerate(
  opts: StreamOptions,
): AsyncGenerator<StreamChunk, void, unknown> {
  const url = `${API_BASE}/${opts.model}:streamGenerateContent?alt=sse`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": opts.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.systemInstruction }] },
      contents: opts.contents,
      tools: opts.tools,
    }),
    signal: opts.signal,
  });

  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    throw new Error(`gemini_http_${res.status}: ${detail.slice(0, 200)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // Gemini SSE frames end with CRLF blank lines (robust to LF too)
    const frames = buffer.split(/\r?\n\r?\n/);
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      for (const line of frame.split(/\r?\n/)) {
        if (!line.startsWith("data: ")) continue;
        try {
          const json = JSON.parse(line.slice(6)) as {
            candidates?: Array<{ content?: { parts?: GeminiPart[] } }>;
          };
          const parts = json.candidates?.[0]?.content?.parts;
          if (parts && parts.length > 0) {
            yield { parts };
          }
        } catch {
          // skip malformed frame
        }
      }
    }
  }
}