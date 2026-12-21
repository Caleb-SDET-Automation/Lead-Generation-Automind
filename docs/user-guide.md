# Automind LeadDesk — Complete User Guide

LeadDesk is Automind’s **LinkedIn lead-generation drafting desk**. Claude prepares research, copy, scores, and reports. A human reviews every draft and does every action on LinkedIn by hand.

It does **not** log into LinkedIn, scrape, auto-send, auto-connect, or auto-engage.

---

## 1. What you get

| Piece | Purpose |
| --- | --- |
| **84 skills** in 12 departments | Guided Claude workflows (posts, DMs, ICP, reports, …) |
| **Lead Gen Context** | One shared company file every skill reads |
| **Drafts** | Every run is saved as Draft → Approved → Used |
| **Lead log** | Manual CRM-lite for people you already talked to |
| **Monthly report** | Funnel ending at booked calls |

**Two ways to work**

1. **Web app** (recommended) — history, approvals, leads, report: https://automind-leaddesk.vercel.app  
2. **Claude Projects** — same skill files, no app (see §10)

---

## 2. Open the live app

1. Go to **https://automind-leaddesk.vercel.app**  
   (or https://automind-leaddesk-automind7.vercel.app)
2. Sign in with your **Vercel account** when prompted (Deployment Protection is on).
3. You should land on the **Dashboard**.

If you only see an offline mock when running skills, ask an admin to set `ANTHROPIC_API_KEY` on the Vercel project and redeploy.

### Local (developers)

```bash
npm install
cp .env.example .env          # set DATABASE_URL + optional ANTHROPIC_API_KEY
npm run db:up                 # Docker Postgres, if available
# or paste a Neon DATABASE_URL into .env
npm run db:setup
npm run dev                   # http://localhost:3000
```

Details: [setup-guide.md](./setup-guide.md), [hosting.md](./hosting.md).

---

## 3. Who does what

| Role | Responsibility |
| --- | --- |
| **LinkedIn operator** | Posts, comments, connection notes, DMs on LinkedIn; marks drafts Used; logs leads |
| **Backup operator** | Same when the primary is away |
| **Approver** | Reviews drafts (can be the same person) |
| **Everyone** | Never invent stats; never paste secrets into skill forms |

Rule of thumb: **Claude drafts → human approves → human pastes on LinkedIn.**

---

## 4. First-time setup (do this once, ~10–15 minutes)

### Step A — Read the policy

Open **Policy** in the nav. Follow Automind’s AI-use rules before you run skills.

### Step B — Fill Lead Gen Context

Open **Context**. Complete every section (template lives in `context/leadgen-context.md`):

1. **Company** — name, what you sell, price range, 3 proof results you can stand behind  
2. **Who we want** — industries, sizes, buyer titles, anti-ICP  
3. **Buyer language** — phrases from real calls/emails; jargon buyers do not use  
4. **Voice** — tone notes, 3 sample posts, words to avoid  
5. **Offers and magnets** — lead magnet, booking link, call format  
6. **Rules** — claims you may not make, topics to avoid, who approves posts/DMs  

Click **Save**. Each save creates a **new version**. Every later skill run uses the latest version.

Update Context whenever your offer, ICP, or voice changes.

### Step C — Connect AI models (at least one key)

LeadDesk supports **Claude, ChatGPT, Gemini, DeepSeek, and Grok**. On each skill run you pick a provider and model (like Cursor).

Without any API key, skills return a labelled **OFFLINE MOCK**.

Add one or more keys in Vercel → Environment Variables (or local `.env`), then open **AI models** in the nav to see which are Connected:

| Env var | Provider |
| --- | --- |
| `ANTHROPIC_API_KEY` | Claude |
| `OPENAI_API_KEY` | ChatGPT |
| `GOOGLE_AI_API_KEY` | Gemini |
| `DEEPSEEK_API_KEY` | DeepSeek |
| `XAI_API_KEY` | Grok |
| `DEFAULT_AI_PROVIDER` | Optional default: `anthropic` / `openai` / `google` / `deepseek` / `xai` |

Booking CTAs use **Cal.diy** (or Cal.com) — put your booking URL in Context → Offers. Do not use Calendly in drafts.

---

## 5. Your first week (recommended route)

On the **Dashboard**, follow this order. Run each skill, then approve and use the output before moving on.

| Order | Skill | What you get |
| --- | --- | --- |
| 1 | **08 ICP Builder** | Clear ICP / anti-ICP snapshot |
| 2 | **15 Headline Writer** | LinkedIn headline options |
| 3 | **29 Magnet Ideas** | Lead magnet ideas that lead to calls |
| 4 | **24 Post Drafts** | Full post drafts ready to review |
| 5 | **50 Resource DM** | DM that offers a resource (you send manually) |

### How to run a skill

1. Open **Skills** (or click a first-week card on the Dashboard).  
2. Open the skill (e.g. `/skills/8`).  
3. Fill the form. Paste **only what the skill needs**.  
4. Optionally tick **redact emails/phones** before the run.  
5. Click **Run**.  
6. Read the result. It is also saved under **Drafts** as status **Draft**.

Do **not** copy to LinkedIn until the draft is **Approved**.

---

## 6. Screens explained

### Dashboard (`/`)

- First-week skill shortcuts  
- Recent runs  
- Draft counts (Draft / Approved / Used)  
- Token usage vs workspace cap  
- Lead counts by stage  

### Skills (`/skills` and `/skills/[number]`)

- 12 departments, 84 skills  
- **Wave A** (20 skills) — full instructions, ready for daily use  
- **Wave B / C** — structured stubs; still runnable, expect thinner quality until fully written  

**Wave A list:** 04, 08, 09, 10, 14, 15, 17, 21, 22, 23, 24, 28, 29, 30, 37, 43, 50, 51, 71, 82

### Context (`/context`)

- Edit the shared Lead Gen Context  
- Save = new version  
- You can restore an older version as a new current version  

### Drafts (`/drafts`)

Every skill run creates a draft.

| Status | Meaning | Copy for LinkedIn |
| --- | --- | --- |
| **Draft** | Not reviewed | Disabled |
| **Approved** | Human OK’d it | Enabled — copy, then paste yourself |
| **Used** | You already posted/sent it | Enabled |

Workflow:

1. Open Drafts → filter if needed  
2. Read the text carefully (facts, voice, Rules)  
3. **Approve**  
4. **Copy for LinkedIn** → paste into LinkedIn yourself  
5. **Mark Used**  

There is **no Send / Post button** for LinkedIn. That is intentional.

### Leads (`/leads`)

Manual lead log only (no LinkedIn import API).

**Add a lead:** name, company, title, source, fit score, stage, consent/source note, next step.

**Stages:** `new` → `contacted` → `qualified` → `booked` → `won` / `lost`  
Changing stage writes a stage event (used in the report).

**CSV paste import:** columns like `name,company,title,source`. Confirm you have a legitimate basis to store the contacts. Duplicates by name+company are skipped.

Store the minimum you need. Prefer notes over sensitive data.

### Report (`/report`)

Monthly view from your own data:

- Leads by stage  
- Booked calls  
- Token use / cost-per-call proxy (when data exists)  
- Recent approved drafts  
- Post stats (if you add them; otherwise empty)

Success is measured in **booked calls**, not likes.

### Policy (`/policy`)

One-page AI-use policy for the team.

---

## 7. Departments and when to use them

| # | Department | Skills | Typical use |
| --- | --- | --- | --- |
| 01 | Market Intel | 01–07 | Category words, competitor notes from **your** sources |
| 02 | ICP | 08–14 | ICP, personas, pain language, scorecard |
| 03 | Profile | 15–21 | Headline, About, proof blocks |
| 04 | Content | 22–28 | Ideas, hooks, post drafts, voice guide |
| 05 | Lead Magnets | 29–35 | Magnet ideas and resource outlines |
| 06 | Engagement | 36–42 | Comment replies (you post them) |
| 07 | Inbound | 43–49 | Triage inbound interest |
| 08 | DMs | 50–56 | Resource / reply DMs (you send them) |
| 09 | Events | 57–63 | Event follow-up (Wave C stubs) |
| 10 | Partnerships | 64–70 | Partner outreach (Wave C stubs) |
| 11 | Qualification | 71–77 | Qualify before booking |
| 12 | Analytics | 78–84 | Monthly report, funnel, cost per call |

---

## 8. Weekly operating rhythm

| Cadence | Actions |
| --- | --- |
| **Start of week** | Check Context still accurate; run **22 Post Ideas** or **26 Content Calendar** if needed |
| **Content days** | **23 Hook Writer** → **24 Post Drafts** → Approve → post manually → mark Used |
| **Daily engagement** | **37 Reply Writer** for comments worth answering |
| **Inbound** | **43 Inbound Router** → **71 Lead Qualifier** → **50/51** DMs if needed |
| **After calls / DMs** | Log or update **Leads**; move stage to `booked` when a call is set |
| **Month end** | **82 Monthly Report** + check **Report** page; set next month’s experiments |

---

## 9. Quality rules (non-negotiable)

1. **No invented facts** — no fake stats, logos, quotes, or market sizes. If missing, ask for input or mark `[NEEDS INPUT]`.  
2. **No LinkedIn automation** — never use bots, scrapers, or auto-DM tools with this system.  
3. **Human approval** — Draft → Approved before copy-out.  
4. **Minimal paste** — only what the skill needs; redact phones/emails when useful.  
5. **Consent / source note** on leads you store.  
6. **Measure bookings**, not vanity metrics.

---

## 10. Using Claude Projects instead (or as backup)

If you prefer chat-only:

1. Create a Claude Project.  
2. Paste instructions from [project-instructions.md](./project-instructions.md).  
3. Upload `context/leadgen-context.md` and the Wave A skill files.  
4. Say: `Run skill 8 ICP Builder` and paste inputs.  
5. Still review and paste to LinkedIn yourself.

Keep Context in sync: if you edit Context in the web app, re-upload the latest text to the Claude Project.

---

## 11. Starting paths by situation

| Situation | Start with |
| --- | --- |
| You post but get few leads | Context → **08** → **15** → **29** → **24** → **50** |
| You get leads but few calls | **14** / **71** → **51** → tighten CTA in **24** → log stages to `booked` |
| Working with a marketer / small team | Shared Context + one named operator; weekly Drafts review; **82** monthly |

---

## 12. Token usage and cost

- Each run uses Claude tokens (context + skill + your paste + output).  
- Dashboard shows usage vs workspace **token cap** (default 2M).  
- At 100% of the cap, new runs are blocked until an admin raises the cap.  
- Prefer light models for tagging/reports; stronger models for ICP and long drafts (configured per skill).

---

## 13. Troubleshooting

| Problem | What to do |
| --- | --- |
| Can’t open the site | Sign in with the Vercel account that has access to team **Automind** |
| Outputs say OFFLINE MOCK | Set `ANTHROPIC_API_KEY` in Vercel env for Production (+ Preview), redeploy |
| “Copy for LinkedIn” disabled | Approve the draft first |
| Generic / weak drafts | Strengthen Context (buyer language, proof, voice samples); re-save |
| Invented-looking facts | Reject; do not Approve; add real facts to Context or the form |
| Run blocked / token error | Cap reached — raise workspace `tokenCap` or wait for next period |
| Skill file missing (local) | `npm run skills:generate` |
| DB errors locally | Check `DATABASE_URL` (Postgres/Neon); `npm run db:setup` |
| Git push doesn’t redeploy | Connect GitHub to Vercel (`vercel git connect --scope automind7`) after Login Connection is set |

---

## 14. Admin checklist (hosting)

| Item | Notes |
| --- | --- |
| Production URL | https://automind-leaddesk.vercel.app |
| Team | Automind (`automind7`) on Vercel |
| Database | Neon (`leaddesk-db`) — `DATABASE_URL` already wired |
| Required secret | `ANTHROPIC_API_KEY` for real Claude output |
| Other env | `CLAUDE_MODEL`, `CLAUDE_MODEL_LIGHT`, `WORKSPACE_NAME` |
| Protection | Vercel Authentication on deployments |
| Docs | [hosting.md](./hosting.md), [ai-use-policy.md](./ai-use-policy.md) |

---

## 15. Quick reference — copy this for the operator

```text
1. Open LeadDesk → Context → keep it accurate
2. Run first-week skills: 08 → 15 → 29 → 24 → 50
3. Drafts → Approve → Copy for LinkedIn → paste yourself → Mark Used
4. Log leads; move to booked when a call is set
5. End of month: skill 82 + Report page
6. Never automate LinkedIn; never invent facts
```

---

## Related docs

- [AI use policy](./ai-use-policy.md)  
- [Setup guide](./setup-guide.md)  
- [Claude Project instructions](./project-instructions.md)  
- [Hosting](./hosting.md)  
- [README](../README.md)  
