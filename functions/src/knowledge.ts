/**
 * Ask Álvaro — curated knowledge base.
 *
 * SOURCE-OF-TRUTH RULE: every fact here comes from Álvaro's public portfolio
 * (alvarolmedo.com) or from information he has explicitly provided. Nothing
 * is invented. NDA projects only expose the public gallery description.
 *
 * Bilingual text (es/en) lives here so the agent can answer in either language.
 */

export interface Bilingual {
  es: string;
  en: string;
}

export interface KnowledgeProject {
  id: string;
  name: string;
  company?: string;
  year: string;
  /** True → only the public description may be shared, never internals. */
  nda: boolean;
  url?: string;
  techs: string[];
  desc: Bilingual;
}

export interface KnowledgeExperience {
  company: string;
  /** Public period when known; omitted when not publicly dated. */
  period?: string;
  note: Bilingual;
}

export const PROFILE = {
  name: "Álvaro Olmedo Aznar",
  handle: "avarodev",
  githubHandle: "@AlvaroOlmedo96",
  role: {
    es: "Ingeniero Frontend especializado en React, enfocado en la era de la IA agéntica",
    en: "Frontend Engineer specialized in React, focused on the agentic-AI era",
  },
  location: { es: "Madrid, España", en: "Madrid, Spain" },
  since: "2019",
  education: {
    es: "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)",
    en: "Higher Technician in Multiplatform Application Development (DAM)",
  },
  bio: {
    es: "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma e Ingeniero Frontend especializado en React. Los últimos años trabajo en la era de la IA agéntica: agentes, MCPs y LLMs integrados en productos web reales. Apasionado por la arquitectura limpia, el rendimiento y las experiencias que se sienten tan bien como se ven.",
    en: "Higher Technician in Multiplatform Application Development and Frontend Engineer specialized in React. Lately I've been working in the agentic-AI era: agents, MCPs and LLMs integrated into real web products. Passionate about clean architecture, performance and crafting experiences that feel as good as they look.",
  },
  availability: {
    es: "Disponible. Abierto a nuevas oportunidades laborales.",
    en: "Available. Open to new professional opportunities.",
  },
} as const;

/** Companies Álvaro has worked with (public ticker on his portfolio). */
export const EXPERIENCE: KnowledgeExperience[] = [
  {
    company: "Sngular",
    period: "2025–2026",
    note: {
      es: "Herramienta interna de operaciones de retail con alto volumen de datos; integración de MCP y automatización de flujos de trabajo (proyecto bajo NDA).",
      en: "Internal retail operations tool handling high data volumes; MCP integration and workflow automation (NDA project).",
    },
  },
  {
    company: "Sygris",
    period: "2022–2024",
    note: {
      es: "Plataforma low-code para crear aplicaciones de negocio con datos en tiempo real y componentes reutilizables (proyecto bajo NDA).",
      en: "Low-code platform for building business applications with real-time data and reusable components (NDA project).",
    },
  },
  {
    company: "BME · atmira",
    period: "2021–2022",
    note: {
      es: "Portal financiero en tiempo real para la principal bolsa española (proyecto bajo NDA).",
      en: "Real-time financial portal for the main Spanish stock exchange (NDA project).",
    },
  },
  {
    company: "Indra",
    note: {
      es: "Empresa tecnológica; parte de su trayectoria profesional.",
      en: "Technology company; part of his professional trajectory.",
    },
  },
  {
    company: "HPE",
    note: {
      es: "Empresa tecnológica; parte de su trayectoria profesional.",
      en: "Technology company; part of his professional trajectory.",
    },
  },
];

/** Projects — public ones with links; NDA ones with the public description only. */
export const PROJECTS: KnowledgeProject[] = [
  {
    id: "ask-alvaro",
    name: "Ask Álvaro",
    year: "2026",
    nda: false,
    url: "https://ask-alvaro.web.app",
    techs: ["Gemini", "Firebase Functions", "Tool Calling", "SSE Streaming", "TypeScript"],
    desc: {
      es: "Este asistente: un agente de IA sobre el perfil profesional de Álvaro, con tool calling sobre Gemini, backend en Firebase Functions y respuestas en streaming. Proyecto open source.",
      en: "This assistant: an AI agent over Álvaro's professional profile, with tool calling on Gemini, a Firebase Functions backend and streaming responses. Open-source project.",
    },
  },
  {
    id: "bolitxe",
    name: "BOLITXE",
    company: "BOLITXE",
    year: "2026",
    nda: false,
    url: "https://bolitxe.com",
    techs: ["Next.js", "TypeScript", "Stripe", "PostgreSQL", "Drizzle ORM", "Tailwind CSS"],
    desc: {
      es: "Tienda online de equipamiento de buceo con catálogo de productos, pago seguro, panel de administración y control de inventario.",
      en: "Online diving-equipment store with product catalog, secure checkout, admin panel and inventory control.",
    },
  },
  {
    id: "sngular-retail",
    name: "Retail Operations Tool",
    company: "Sngular",
    year: "2025–2026",
    nda: true,
    techs: ["Angular", "TypeScript", "RxJS", "MCP", "REST APIs"],
    desc: {
      es: "Herramienta interna para gestionar operaciones de tiendas con alto volumen de datos. Automatiza flujos de trabajo del equipo. (Bajo NDA: no se comparte detalle interno.)",
      en: "Internal tool for managing high-volume retail store operations. Automates team workflows. (Under NDA: internal details are not shared.)",
    },
  },
  {
    id: "sygris-lowcode",
    name: "Low-code Platform",
    company: "Sygris",
    year: "2022–2024",
    nda: true,
    techs: ["React", "TypeScript", "RxJS", "DDD", "Storybook", "Cypress"],
    desc: {
      es: "Plataforma para crear aplicaciones de negocio sin escribir tanto código, con datos en tiempo real y componentes reutilizables. (Bajo NDA.)",
      en: "Platform for creating business applications with less code, real-time data and reusable components. (Under NDA.)",
    },
  },
  {
    id: "bme-portal",
    name: "Financial Portal",
    company: "BME · atmira",
    year: "2021–2022",
    nda: true,
    techs: ["Angular", "TypeScript", "WebSockets", "Chart.js", "REST APIs"],
    desc: {
      es: "Portal financiero en tiempo real para la principal bolsa española, con gráficas interactivas. (Bajo NDA.)",
      en: "Real-time financial portal for the main Spanish stock exchange with interactive charts. (Under NDA.)",
    },
  },
  {
    id: "mimovie",
    name: "MiMovie",
    year: "2023",
    nda: false,
    url: "https://mimovieinfo.web.app/home",
    techs: ["Angular", "Firebase", "TheMovieDB"],
    desc: {
      es: "Web personal para consultar películas, series y actores, conectada a una base de datos de cine.",
      en: "Personal web app to browse movies, TV shows and actors, connected to a movie database.",
    },
  },
  {
    id: "avarodevui",
    name: "AvaroDevUI",
    year: "2022",
    nda: false,
    url: "https://avarodev-ui-angular.web.app/",
    techs: ["Stencil.js", "Web Components"],
    desc: {
      es: "Librería de componentes web reutilizables con documentación y ejemplos para interfaces consistentes.",
      en: "Reusable web-component library with documentation and examples for consistent interfaces.",
    },
  },
];

export const SKILL_GROUPS: Array<{ group: Bilingual; items: string[] }> = [
  {
    group: { es: "Tecnologías principales", en: "Core technologies" },
    items: ["React", "Next.js", "Angular", "TypeScript", "JavaScript", "HTML5", "CSS3", "Node.js"],
  },
  {
    group: { es: "Frontend", en: "Frontend" },
    items: ["Vite", "SCSS", "Tailwind CSS", "Stencil.js"],
  },
  {
    group: { es: "Herramientas", en: "Tooling" },
    items: ["Git", "pnpm", "Webpack", "Vitest", "ESLint", "Firebase"],
  },
  {
    group: { es: "Backend", en: "Backend" },
    items: ["Node.js", "Express", "REST APIs", "PostgreSQL"],
  },
  {
    group: { es: "Diseño", en: "Design" },
    items: ["Figma", "Motion design", "Design systems", "a11y"],
  },
  {
    group: { es: "IA y Agentes", en: "AI & Agents" },
    items: [
      "AI Agents",
      "MCPs",
      "LLMs",
      "Prompt Engineering",
      "GitHub Copilot",
      "OpenAI API",
      "Claude API",
    ],
  },
];

export const EXPLORING: string[] = ["Three.js", "Rust", "Astro"];

export const SERVICES: Array<{ title: Bilingual; featured: boolean }> = [
  {
    title: { es: "Desarrollo web", en: "Web development" },
    featured: true,
  },
  {
    title: { es: "Diseño responsive", en: "Responsive design" },
    featured: false,
  },
  {
    title: { es: "Desarrollo de apps (React Native)", en: "App development (React Native)" },
    featured: false,
  },
  {
    title: { es: "Rendimiento", en: "Performance" },
    featured: false,
  },
  {
    title: { es: "Buenas prácticas", en: "Good practices" },
    featured: false,
  },
  {
    title: { es: "UI / UX Design", en: "UI / UX Design" },
    featured: false,
  },
  {
    title: { es: "Agentes IA y MCPs", en: "AI Agents & MCPs" },
    featured: true,
  },
];

export const CONTACT = {
  portfolio: "https://alvarolmedo.com",
  linkedin: "https://www.linkedin.com/in/alvaroolmedoaznar",
  github: "https://github.com/AlvaroOlmedo96",
  npm: "https://www.npmjs.com/~avarodev",
  repo: "https://github.com/AlvaroOlmedo96/ask-alvaro",
} as const;

export const ASSISTANT = {
  name: "Ask Álvaro",
  model: "Gemini 2.5 Flash",
  stack: {
    es: "Agente con tool calling sobre Gemini, backend en Firebase Functions (Node.js) y streaming SSE hacia una UI React.",
    en: "Tool-calling agent on Gemini, Firebase Functions (Node.js) backend and SSE streaming into a React UI.",
  },
} as const;