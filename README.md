# Ask Álvaro

Public AI assistant about [Álvaro Olmedo](https://alvarolmedo.com) — a tool-calling
agent over his professional profile, built as a portfolio piece for the agentic-AI era.

**Live**: https://ask-alvaro.web.app

## What it is

A streaming chat assistant that answers questions about Álvaro's experience, projects,
skills and services — grounded **exclusively** in a curated knowledge base derived from
his public portfolio. No hallucinated facts: if it's not in `knowledge.ts`, the agent
says so and points to the contact links.

- **Agent**: Gemini 2.5 Flash with real tool calling (`get_profile`, `get_experience`,
  `get_project`, `get_skills`, `get_services`, `get_contact`, `get_assistant_info`)
- **Backend**: Firebase Functions v2 (Node 20, us-central1) with SSE streaming,
  per-IP + daily rate limits, and the API key in Secret Manager (never in the client)
- **Frontend**: React 18 + Vite + TypeScript, editorial dark UI aligned with
  alvarolmedo.com, ES/EN, a11y-aware (aria-live log, reduced-motion)
- **Safety**: NDA projects only expose their public description; guardrails in the
  system prompt keep the assistant on-topic

## Structure

```
ask-alvaro/
├── functions/          ← Firebase Function (agent + tools + knowledge)
│   └── src/
│       ├── index.ts    ← HTTP endpoint, SSE, rate limiting, CORS
│       ├── knowledge.ts← curated source-of-truth data (ES/EN)
│       ├── tools.ts    ← tool declarations + local executors
│       └── prompt.ts   ← system prompts (ES/EN) with guardrails
└── web/                ← React chat UI (deployed as Firebase site "ask-alvaro")
```

## Local development

```bash
pnpm install
firebase emulators:start --only functions   # terminal 1
GEMINI_API_KEY=... pnpm dev:web             # terminal 2 → http://localhost:5173
```

The Vite dev server proxies `/api` to the Functions emulator.

## Deploy

```bash
firebase functions:secrets:set GEMINI_API_KEY   # once
firebase deploy                                  # hosting site "ask-alvaro" + function
```

## Roadmap

- [x] Phase 1 — MVP: Gemini agent + tool calling + streaming UI + deploy
- [ ] Phase 2 — `portfolio-mcp`: same tools exposed over MCP (Streamable HTTP), open source
- [ ] Phase 3 — optional floating widget inside alvarolmedo.com

## License

MIT — see [LICENSE](./LICENSE). Knowledge base content © Álvaro Olmedo Aznar.