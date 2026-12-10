# Ask Álvaro

Public AI assistant about [Álvaro Olmedo](https://alvarolmedo.com) — a tool-calling
agent over his professional profile, built as a portfolio piece for the agentic-AI era.

**Live**: https://ask-alvaro.web.app

## What it is

A streaming chat assistant that answers questions about Álvaro's experience, projects,
skills and services — grounded **exclusively** in a curated knowledge base derived from
his public portfolio. No hallucinated facts: if it's not in `knowledge.ts`, the agent
says so and points to the contact links.

- **Agent**: Gemini 3.5 Flash-Lite with real tool calling (`get_profile`, `get_experience`,
  `get_project`, `get_skills`, `get_services`, `get_contact`, `get_assistant_info`)
- **Backend**: Cloudflare Worker (free plan, no card) — zero-dependency Gemini REST
  client, SSE streaming, per-IP + daily rate limits, CORS allowlist, `GEMINI_API_KEY`
  in Worker secrets (never in the client)
- **Frontend**: React 18 + Vite + TypeScript on Firebase Hosting — editorial dark UI
  aligned with alvarolmedo.com, ES/EN, a11y-aware (aria-live log, reduced-motion)

## Auto-sync with the portfolio

`knowledge.ts` is the curated baseline. On top of it, the worker fetches
`https://alvarolmedo.com/ai-data.json` — a JSON export the portfolio generates
during its build (`scripts/export-ai-data.mjs`, public data only) — with a
10-minute in-memory cache and stale-while-error semantics:

- publish the portfolio → the assistant answers with fresh data, no manual sync
- portfolio down → last good payload keeps serving
- nothing cached yet → bundled `knowledge.ts` baseline

The merge keeps the curated editorial notes (NDA flags, one-line summaries) and
takes live periods, skills, services, bio and availability from the JSON.

## Structure

```
ask-alvaro/
├── worker/               ← Cloudflare Worker (agent + tools + knowledge)
│   └── src/
│       ├── index.ts      ← fetch handler, SSE, rate limiting, CORS
│       ├── gemini.ts     ← minimal Gemini REST client (fetch + SSE)
│       ├── knowledge.ts  ← curated baseline data (ES/EN)
│       ├── live-data.ts  ← live portfolio fetch (ai-data.json, cached)
│       ├── tools.ts      ← tool declarations + local executors
│       └── prompt.ts     ← system prompts (ES/EN) with guardrails
└── web/                  ← React chat UI (Firebase Hosting site "ask-alvaro")
```

## Local development

```bash
pnpm install
# worker/.dev.vars → GEMINI_API_KEY=...
pnpm dev:worker          # terminal 1 → http://localhost:8787
VITE_API_URL=http://localhost:8787 pnpm dev:web   # terminal 2 → http://localhost:5173
```

Prompt regression checks (no network needed):

```bash
pnpm --filter worker prompt-eval            # static guardrail checks (ES/EN)
pnpm --filter worker prompt-eval -- --live  # + behavioral cases vs the deployed API
```

## Deploy

```bash
# Worker (once): Cloudflare free account, no card needed
cd worker
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy            # → https://ask-alvaro-api.<subdomain>.workers.dev

# Web: point the build at the Worker URL, then deploy to Firebase Hosting
echo "VITE_API_URL=https://ask-alvaro-api.<subdomain>.workers.dev" > web/.env.production
pnpm deploy:web                # → https://ask-alvaro.web.app
```

Add the deployed origins to `ALLOWED_ORIGINS` in `worker/src/index.ts` if needed.

## Roadmap

- [x] Phase 1 — MVP: Gemini agent + tool calling + streaming UI + deploy
- [ ] Phase 2 — `portfolio-mcp`: same tools exposed over MCP (Streamable HTTP), open source
- [ ] Phase 3 — optional floating widget inside alvarolmedo.com

## License

MIT — see [LICENSE](./LICENSE). Knowledge base content © Álvaro Olmedo Aznar.