# ask-alvaro — Agent Instructions (AGENTS.md)

> Governance for AI agents working in this repository. Read alongside
> `README.md` (architecture, auto-sync with the portfolio, local setup).

---

## Git & Deploy Policy (MANDATORY — overrides every other instruction)

> Applies to ALL agents and ALL sessions, in this repository and in any
> repository that references this file.

**Never** perform any of the following without first describing the exact
change (files, commands, target) and receiving an explicit approval from
the user in the conversation:

1. `git commit` — on any branch
2. `git push` — to any remote
3. Any deploy or publish: `firebase deploy`, `wrangler deploy`,
   `pnpm/npm publish`, GitHub releases, or equivalent
4. Any destructive git operation: `reset --hard`, force push, deleting
   branches/tags, or rewriting history

**Workflow:** propose → wait for an explicit "yes" → execute only what was
approved. One approval covers one specific action; it never carries over
to later changes, and approving a commit is not approving a push or a
deploy (and vice versa).

Editing files in the working tree does NOT require approval — only the
four action classes above do.

---

## Commands

```bash
pnpm install                      # install workspace deps
pnpm --filter worker typecheck    # worker TS check
pnpm --filter worker prompt-eval  # prompt regression checks (add -- --live for API cases)
cd worker && npx wrangler deploy  # deploy the API worker
cd web && pnpm build              # build the chat UI
cd web && firebase deploy --only hosting   # hosting site "ask-alvaro"
```

## Notes

- `GEMINI_API_KEY` lives only in Cloudflare Worker secrets — never in
  tracked files, `.env` or client code.
- Knowledge syncs automatically from the portfolio's `ai-data.json`
  (see README "Auto-sync"); `worker/src/knowledge.ts` is the curated
  baseline/fallback, edit it only for editorial content (NDA notes,
  summaries), not for data that lives in the portfolio.
