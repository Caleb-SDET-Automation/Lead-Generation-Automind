# Automind LeadDesk

An internal tool for drafting B2B lead-generation content (LinkedIn posts, DMs, profile copy, reports) with Claude, then reviewing it as a human and pasting it out manually.

LeadDesk is a **drafting and tracking desk**. It does not touch LinkedIn.

## Scope

### Stage 1: Claude Projects (no code)

- 84 skills across 12 departments, stored as Markdown in `skills/`.
- One shared context file: `context/leadgen-context.md`.
- Use them in a Claude Project with the instructions in [`docs/project-instructions.md`](docs/project-instructions.md).
- Wave A (20 skills) is fully written; Wave B and C are structured stubs.

### Stage 2: LeadDesk web app (this repo)

- **Dashboard**: first-week route (8, 15, 29, 24, 50), recent runs, draft counts, token usage vs cap, lead stage counts.
- **Skills**: browse by department, run a skill with a form built from the catalog, see last outputs.
- **Context**: edit the Lead Gen Context; every save is a new version.
- **Drafts**: every run creates a Draft. Approve, then copy and paste by hand, then mark Used.
- **Leads**: manual lead log with stages, fit score, consent note, and pasted-CSV import.
- **Report**: monthly funnel from your own data, booked calls, token cost proxy, approved drafts.
- **Policy**: renders [`docs/ai-use-policy.md`](docs/ai-use-policy.md).

## Guardrails

- **No LinkedIn automation.** No login, scraping, browser automation, unofficial or official send APIs, auto-connect, auto-DM, or auto-comment. None exist in this codebase and none should be added.
- **Human in the loop.** Outputs are drafts. "Copy for LinkedIn" is disabled until a draft is Approved; you post it yourself and mark it Used.
- **No invented facts.** The system prompt and every skill forbid fabricated stats, customers, and quotes. Review before approving.
- **Data minimisation.** Optional redaction of emails and phone numbers before a run. CSV import is paste-only and asks you to confirm a legitimate basis to store contacts.
- **Secrets.** `.env` is git-ignored. Only `.env.example` (placeholders) is committed.

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4, Prisma (PostgreSQL), Zod, Anthropic SDK.

**Hosting:** see [`docs/hosting.md`](docs/hosting.md) (Vercel + Neon).

> Next.js 16 differs from older versions. See `AGENTS.md` and `node_modules/next/dist/docs/` before changing framework-level code.

## Run it

Requirements: Node.js 20+.

```bash
npm install
cp .env.example .env          # set ANTHROPIC_API_KEY (optional) and others
npm run db:up                 # Postgres via Docker (required)
npm run skills:generate       # only if skills/ is empty
npm run db:setup              # create tables + seed workspace
npm run test:skills           # verify Wave A skill files
npm run dev                   # http://localhost:3000
```

To put it on the internet, follow **[docs/hosting.md](docs/hosting.md)** (Vercel + Neon).

Without a real `ANTHROPIC_API_KEY`, runs return a clearly labelled offline mock, so you can try the whole UI without spending tokens.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run db:push` / `db:seed` / `db:setup` | Prisma schema push and seed |
| `npm run skills:generate` | Regenerate skill Markdown from `skills/catalog.ts` (overwrites files) |
| `npm run test:skills` | Check Wave A skills have When to use, Method, Output format, Quality checks |

### Environment

See `.env.example`: `DATABASE_URL`, `ANTHROPIC_API_KEY`, `CLAUDE_MODEL`, `CLAUDE_MODEL_LIGHT`, `WORKSPACE_NAME`.

## Project layout

```
context/leadgen-context.md   shared company context
skills/                      84 skill files + catalog.ts
docs/                        policy, setup guide, Claude Project instructions
prisma/                      schema + seed
scripts/                     generate-skills, test-skills
src/app/                     pages and Server Actions (src/app/actions)
src/components/              Nav, StatusBadge, SkillForm, TokenMeter, ...
src/lib/                     runner, claude, workspace, redact, leads helpers
```

## Docs

- **[Complete user guide](docs/user-guide.md)** — how to use the live app day to day
- [AI use policy](docs/ai-use-policy.md)
- [Setup guide](docs/setup-guide.md)
- [Claude Project instructions](docs/project-instructions.md)
- [Hosting](docs/hosting.md)
