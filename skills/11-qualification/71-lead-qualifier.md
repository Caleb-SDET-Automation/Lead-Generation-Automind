---
name: "71 Lead Qualifier"
description: "Qualify a lead against ICP and recommend next step."
department: "Qualification"
number: 71
wave: A
model_tier: standard
---

# 71 Lead Qualifier

Qualify a lead against ICP and recommend next step.

## When to use

Before booking or declining a call. Frequency: per promising lead.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Lead details and conversation notes** (required)
- Optional: extra notes for this run

## Method

1. Score against ICP scorecard logic (skill 14 style) using only provided notes.
2. List green flags, red flags, and unknowns.
3. Recommend: book, nurture with resource, or politely close.
4. Draft a short handover note for the call owner.

## Output format

**Fit summary** → **Flags** → **Recommendation** → **Handover note** → **Questions to ask on the call**

## Worked example (Harborline Analytics)

Qualified a Head of Growth at a 60-person SaaS firm as “book,” with unknowns on budget cycle.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
