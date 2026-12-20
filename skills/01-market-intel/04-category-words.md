---
name: "04 Category Words"
description: "Turn buyer language into category words and phrases you can use in headlines and posts."
department: "Market Intel"
number: 4
wave: A
model_tier: standard
---

# 04 Category Words

Turn buyer language into category words and phrases you can use in headlines and posts.

## When to use

Use when you need shared vocabulary for headlines, posts, and magnets. Frequency: once at setup, then after major ICP changes.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Phrases from calls, emails, or posts** (required)
- Optional: extra notes for this run

## Method

1. Read Company, Who we want, and Buyer language from context.
2. Cluster pasted phrases into problem, desire, objection, and proof language.
3. Prefer buyer words over internal jargon listed in context.
4. Propose 8–12 category words/phrases with a one-line “where to use” note.
5. Call out any phrase that violates Rules or sounds like invented certainty.

## Output format

| Phrase | Cluster | Where to use | Notes |
| --- | --- | --- | --- |
| … | problem / desire / objection / proof | headline / post / DM / magnet | … |

Then a 5-bullet summary of the strongest vocabulary set.

## Worked example (Harborline Analytics)

Input phrases included “our pipeline review is chaos” and “we need foresight, not more dashboards.”
Output emphasized *pipeline review chaos*, *foresight not dashboards*, and avoided inventing market share.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
