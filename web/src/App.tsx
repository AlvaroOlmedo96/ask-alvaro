import { useCallback, useEffect, useRef, useState } from "react";
import { UI } from "./i18n";
import { streamChat } from "./lib/api";
import type { ChatMessage, Lang } from "./types";
import Header from "./components/Header";
import Suggestions from "./components/Suggestions";
import Message from "./components/Message";
import Composer from "./components/Composer";
import Footer from "./components/Footer";

const LANG_KEY = "ask-alvaro-lang";

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const stored = localStorage.getItem(LANG_KEY);
    return stored === "en" ? "en" : "es";
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const abortedRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = UI[lang];

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Keep the chat log pinned to the bottom while streaming
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: trimmed,
      };
      const aiId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: aiId, role: "assistant", text: "", streaming: true },
      ]);
      setBusy(true);

      const controller = new AbortController();
      abortRef.current = controller;
      abortedRef.current = false;

      streamChat(
        trimmed,
        lang,
        {
          onToken: (token) =>
            setMessages((prev) =>
              prev.map((m) => (m.id === aiId ? { ...m, text: m.text + token } : m)),
            ),
          onDone: () => {
            setBusy(false);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiId
                  ? {
                      ...m,
                      streaming: false,
                      error: m.text.length === 0 && !abortedRef.current,
                    }
                  : m,
              ),
            );
          },
          onError: (serverMessage) => {
            setBusy(false);
            abortRef.current = null;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiId
                  ? {
                      ...m,
                      streaming: false,
                      error: true,
                      text: m.text || serverMessage || t.errorGeneric,
                    }
                  : m,
              ),
            );
          },
        },
        controller.signal,
      );
    },
    [busy, lang, t.errorGeneric],
  );

  const stop = useCallback(() => {
    abortedRef.current = true;
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
    setMessages((prev) => prev.map((m) => ({ ...m, streaming: false })));
  }, []);

  const showSuggestions = messages.length === 0 && !busy;

  return (
    <div className="app">
      <Header
        lang={lang}
        onToggleLang={() => setLang((l) => (l === "es" ? "en" : "es"))}
        title={t.title}
        subtitle={t.subtitle}
        aiBadge={t.aiBadge}
      />

      <main className="chat" ref={scrollRef}>
        <div className="chat__log" role="log" aria-live="polite" aria-label={t.title}>
          {showSuggestions && <Suggestions items={t.suggestions} onPick={send} />}

          {messages.map((m) => (
            <Message key={m.id} message={m} thinking={t.thinking} />
          ))}
        </div>
      </main>

      <Composer
        placeholder={t.placeholder}
        sendLabel={t.send}
        stopLabel={t.stop}
        busy={busy}
        onSend={send}
        onStop={stop}
      />

      <Footer
        built={t.footerBuilt}
        openSource={t.footerOpenSource}
        portfolio={t.linkPortfolio}
        github={t.linkGithub}
        disclaimer={t.disclaimer}
        privacyHint={t.privacyHint}
      />
    </div>
  );
}