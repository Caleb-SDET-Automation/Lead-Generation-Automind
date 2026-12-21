# Setup Guide

Two ways to use Automind LeadDesk. They share the same skill files and context file.

For day-to-day use of the live product, see the **[Complete user guide](./user-guide.md)**.

## A. Claude Projects (no code, fastest start)

1. Create a new Project at claude.ai.
2. Open **Set custom instructions** and paste the block from [`project-instructions.md`](./project-instructions.md).
3. Fill in `context/leadgen-context.md` (about 10 minutes): company, delivery proof, ICP, buyer language, voice, offers, rules.
4. Upload to the Project knowledge: `context/leadgen-context.md` and the Wave A skills (`skills/*/*.md` for numbers 4, 8, 9, 10, 14, 15, 17, 21, 22, 23, 24, 28, 29, 30, 37, 43, 50, 51, 71, 82).
5. Start a chat: "Run skill 8 ICP Builder." Paste inputs when asked.
6. Review the output, edit it, and paste into LinkedIn yourself.

Tips: start a new chat per skill; re-upload the context after you change it; never paste secrets.

## B. LeadDesk web app

### Live (already hosted)

1. Open https://automind-leaddesk.vercel.app and sign in with Vercel.
2. Follow the [user guide](./user-guide.md) — Context → first-week skills → Drafts → Leads → Report.
3. For real Claude output, ensure `ANTHROPIC_API_KEY` is set on the Vercel project.

### Local development

Requirements: Node.js 20+, npm, and PostgreSQL (Docker Compose or a Neon URL).

```bash
npm install
cp .env.example .env        # then edit .env
npm run db:up               # optional: local Postgres via Docker
npm run skills:generate     # only if the skills/ folders are empty
npm run db:setup            # create tables + default workspace
npm run test:skills         # checks Wave A skill files have required sections
npm run dev                 # http://localhost:3000
```

### Environment variables

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (local Docker or Neon). |
| `ANTHROPIC_API_KEY` | Optional. Without a real key, runs return an offline mock so you can test the UI. |
| `CLAUDE_MODEL` / `CLAUDE_MODEL_LIGHT` | Standard and light model ids. |
| `WORKSPACE_NAME` | Name for the default workspace. |

`.env` is git-ignored. Never commit keys. Hosting details: [`hosting.md`](./hosting.md).

### First session in the app

1. **Context**: review and save your Lead Gen Context (creates a new version).
2. **Skills**: run 8, 15, 29, 24, 50 from the dashboard route.
3. **Drafts**: review, Approve, then use "Copy for LinkedIn" and paste manually; mark Used afterwards.
4. **Leads**: log people you have talked to; move stages as conversations progress.
5. **Report**: check the monthly funnel.

### Token cap

Each workspace has a token cap (default 2,000,000). The dashboard shows usage; runs stop at 100%. Raise `tokenCap` on the Workspace row (Prisma Studio: `npx prisma studio`).
