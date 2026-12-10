import type { Lang } from "../types";

/**
 * Backend base URL. Production/preview read VITE_API_URL (the deployed
 * Cloudflare Worker); dev falls back to the /api Vite proxy if configured.
 */
const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

/** SSE event shapes emitted by the chat function. */
export type ChatEvent =
  | { type: "token"; text: string }
  | { type: "tool"; name: string }
  | { type: "done" }
  | { type: "error"; message: string };

export interface StreamCallbacks {
  onToken: (text: string) => void;
  onTool?: (name: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

/**
 * Streams a chat turn from /api/chat (same-origin via hosting rewrite).
 * Returns an abort function to stop the stream.
 */
export function streamChat(
  message: string,
  lang: Lang,
  callbacks: StreamCallbacks,
  signal: AbortSignal,
): void {
  let received = false;

  void (async () => {
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, lang }),
        signal,
      });

      if (!res.ok || !res.body) {
        callbacks.onError("");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        // SSE frames are separated by a blank line (LF or CRLF)
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          const line = frame.trim();
          if (!line.startsWith("data: ")) continue;
          try {
            const event = JSON.parse(line.slice(6)) as ChatEvent;
            if (event.type === "token") {
              received = true;
              callbacks.onToken(event.text);
            } else if (event.type === "tool" && callbacks.onTool) callbacks.onTool(event.name);
            else if (event.type === "done") callbacks.onDone();
            else if (event.type === "error") callbacks.onError(event.message);
          } catch {
            // ignore malformed frames
          }
        }
      }

      callbacks.onDone();
    } catch {
      // Aborted streams land here too — surface a clean error only if the
      // user never received any token
      if (!received) callbacks.onError("");
      else callbacks.onDone();
    }
  })();
}