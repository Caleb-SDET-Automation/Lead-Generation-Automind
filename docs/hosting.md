# Hosting Automind LeadDesk

Recommended stack: **Vercel** (Next.js app) + **Neon** (managed Postgres).

SQLite is not used in production. Local development uses Postgres via Docker Compose.

## 1. Prerequisites

- A [GitHub](https://github.com) repo with this project pushed
- A [Vercel](https://vercel.com) account
- A [Neon](https://neon.tech) account (free tier is enough to start)
- An [Anthropic](https://console.anthropic.com/) API key for real Claude runs

## 2. Create the database (Neon)

1. Create a project in Neon (pick a region you are comfortable storing lead data in).
2. Copy the **connection string** (prefer the pooled / serverless URL Neon shows for Vercel).
3. It looks like:
   `postgresql://USER:PASSWORD@HOST/neondb?sslmode=require`

## 3. Deploy on Vercel

### Option A — Dashboard (simplest)

1. [Import the GitHub repo](https://vercel.com/new).
2. Framework preset: **Next.js** (auto-detected).
3. Add environment variables:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Neon connection string |
| `ANTHROPIC_API_KEY` | Your Anthropic key |
| `CLAUDE_MODEL` | `claude-sonnet-4-5` |
| `CLAUDE_MODEL_LIGHT` | `claude-haiku-4-5` |
| `WORKSPACE_NAME` | `Automind Infotech` |

4. Deploy.
5. After the first deploy, create tables and seed:

```bash
# From your laptop, pointing at the Neon URL:
DATABASE_URL="postgresql://..." npm run db:setup
```

Or in the Vercel project → Settings → Environment Variables, then run the same locally once against production `DATABASE_URL`.

### Option B — CLI

```bash
npx vercel login
npx vercel        # link project, set envs when prompted or via dashboard
DATABASE_URL="postgresql://..." npm run db:setup
npx vercel --prod
```

## 4. Local development with Postgres

**Option A — Docker** (if Docker Desktop is installed):

```bash
npm run db:up          # starts Postgres on localhost:5432
cp .env.example .env   # points at local Docker Postgres
npm run db:setup
npm run dev
```

**Option B — Neon for local too** (no Docker needed): put the same Neon `DATABASE_URL` in `.env`, then `npm run db:setup && npm run dev`.

## 5. After go-live checks

- Open `/policy` and confirm the AI-use policy loads
- Run first-week skills: 08 → 15 → 29 → 24 → 50
- Confirm drafts stay **Draft** until you Approve (no LinkedIn send button)
- Set a workspace retention period that counsel is happy with

## 6. Security notes

- Never commit `.env`
- Restrict who can access the Vercel deployment (Vercel password protection or SSO) while this is an internal Automind tool
- Stage 3 will add real auth and multi-workspace isolation; until then treat the URL as private
