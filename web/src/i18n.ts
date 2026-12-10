import type { Lang } from "./types";

/**
 * Lightweight ES/EN UI dictionary (no i18next needed for a single-page demo).
 */
export const UI: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    aiBadge: string;
    placeholder: string;
    send: string;
    stop: string;
    thinking: string;
    suggestions: string[];
    footerBuilt: string;
    footerOpenSource: string;
    linkPortfolio: string;
    linkGithub: string;
    langSwitch: string;
    errorGeneric: string;
    disclaimer: string;
    privacyHint: string;
  }
> = {
  es: {
    title: "Ask Álvaro",
    subtitle: "Pregunta lo que quieras sobre mi trabajo",
    aiBadge: "Asistente IA",
    placeholder: "Escribe tu pregunta…",
    send: "Enviar",
    stop: "Detener",
    thinking: "Consultando…",
    suggestions: [
      "¿Qué experiencia tiene Álvaro?",
      "¿Qué proyectos ha construido?",
      "¿Cómo trabaja con IA y agentes?",
      "¿Cómo puedo contactarle?",
    ],
    footerBuilt: "Construido con Gemini 3.5 Flash-Lite · Cloudflare Workers · Tool Calling",
    footerOpenSource: "Código abierto",
    linkPortfolio: "Portfolio",
    linkGithub: "GitHub",
    langSwitch: "Switch to English",
    errorGeneric:
      "El asistente no está disponible en este momento. Inténtalo de nuevo en unos instantes.",
    disclaimer: "Asistente de IA · Las respuestas se generan a partir de su portfolio público",
    privacyHint: "No compartas datos personales ni sensibles en el chat.",
  },
  en: {
    title: "Ask Álvaro",
    subtitle: "Ask anything about my work",
    aiBadge: "AI Assistant",
    placeholder: "Type your question…",
    send: "Send",
    stop: "Stop",
    thinking: "Consulting…",
    suggestions: [
      "What is Álvaro's experience?",
      "What projects has he built?",
      "How does he work with AI and agents?",
      "How can I contact him?",
    ],
    footerBuilt: "Built with Gemini 3.5 Flash-Lite · Cloudflare Workers · Tool Calling",
    footerOpenSource: "Open source",
    linkPortfolio: "Portfolio",
    linkGithub: "GitHub",
    langSwitch: "Cambiar a español",
    errorGeneric:
      "The assistant is unavailable right now. Please try again in a moment.",
    disclaimer: "AI assistant · Answers are generated from his public portfolio",
    privacyHint: "Please don't share personal or sensitive data in the chat.",
  },
};
