---
name: "43 Inbound Router"
description: "Route inbound interest into next actions and owners."
department: "Inbound"
number: 43
wave: A
model_tier: light
---

# 43 Inbound Router

Route inbound interest into next actions and owners.

## When to use

When several inbound comments/DMs/notes pile up. Frequency: daily triage.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Inbound items (comments, DMs, form notes)** (required)
- Optional: extra notes for this run

## Method

1. Classify each item: hot lead, nurture, not-ICP, needs info, spam/irrelevant.
2. Assign a next action and owner role (operator / sales).
3. Suggest which LeadDesk skill to run next (e.g. 71, 50, 51).
4. Do not create fake contact details.

## Output format

| Item | Class | Next action | Owner | Next skill |
| --- | --- | --- | --- | --- |

Priority queue of the top 3.

## Worked example (Harborline Analytics)

Routed a COO asking about pricing to Lead Qualifier (71) before a meeting ask.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
