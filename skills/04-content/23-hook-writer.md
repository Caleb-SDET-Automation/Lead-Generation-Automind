---
name: "23 Hook Writer"
description: "Write opening hooks for posts without fake urgency."
department: "Content"
number: 23
wave: A
model_tier: standard
---

# 23 Hook Writer

Write opening hooks for posts without fake urgency.

## When to use

Right before drafting a post. Frequency: per post.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Post angle or draft topic** (required)
- Optional: extra notes for this run

## Method

1. Write 8 hooks for the given angle.
2. Vary openings: specific scene, contrarian-but-true, question, numbered tension.
3. Ban fake urgency, engagement bait, and invented stats.
4. Mark 2 hooks as safest for the stated voice.

## Output format

Numbered hooks with labels: safe / bold / question. Recommend two.

## Worked example (Harborline Analytics)

Rejected “I 10x’d pipeline in 7 days” because no such proof existed in context.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
