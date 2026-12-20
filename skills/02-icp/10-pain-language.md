---
name: "10 Pain Language"
description: "Extract and sharpen pain language buyers actually use."
department: "ICP"
number: 10
wave: A
model_tier: standard
---

# 10 Pain Language

Extract and sharpen pain language buyers actually use.

## When to use

Before major content or DM sprints. Frequency: monthly or after a batch of sales calls.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Buyer quotes or paraphrases** (required)
- Optional: extra notes for this run

## Method

1. Separate real quotes/paraphrases from internal jargon.
2. Rewrite for clarity without adding new claims.
3. Rank pains by how often they appear in the paste + context.
4. Produce “say this / not that” pairs.

## Output format

| Pain (buyer words) | Sharpened line | Say this | Not that |
| --- | --- | --- | --- |

Short ranked list of top 5 pains.

## Worked example (Harborline Analytics)

Turned “reporting takes forever every Monday” into a sharpened line without inventing hours saved.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
