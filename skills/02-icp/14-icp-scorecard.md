---
name: "14 ICP Scorecard"
description: "Score leads against your ICP with a simple weighted scorecard."
department: "ICP"
number: 14
wave: A
model_tier: light
---

# 14 ICP Scorecard

Score leads against your ICP with a simple weighted scorecard.

## When to use

When logging or reviewing a lead. Frequency: per lead or weekly triage.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Lead name, company, title, and notes** (required)
- Optional: extra notes for this run

## Method

1. Build a weighted scorecard from ICP fields in context (fit, timing, authority, clarity of need).
2. Score only on evidence in the lead blurb; mark unknown as unknown.
3. Recommend: pursue, nurture, or disqualify — with one next step.
4. Never invent company revenue or headcount.

## Output format

| Criterion | Weight | Score 1–5 | Evidence |
| --- | --- | --- | --- |

**Total**, **Recommendation**, **Next step**, **Missing data**.

## Worked example (Harborline Analytics)

Lead was a COO at a 40-person B2B firm; score reflected title fit and noted missing budget evidence.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
