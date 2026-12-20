---
name: "28 Voice Guide"
description: "Codify voice rules from sample posts and context."
department: "Content"
number: 28
wave: A
model_tier: standard
---

# 28 Voice Guide

Codify voice rules from sample posts and context.

## When to use

Early in setup and after voice drifts. Frequency: once, then as needed.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **2–3 sample posts that sound like you** (required)
- Optional: extra notes for this run

## Method

1. Infer tone, sentence length, and stance from sample posts + Voice section.
2. Produce do / don’t rules and banned phrases.
3. Include a short “sound like us” paragraph template.
4. Note conflicts between samples and context Rules.

## Output format

### Voice principles
### Do / Don’t table
### Banned phrases
### Template paragraph

## Worked example (Harborline Analytics)

Captured plain B2B tone; banned “synergy” and “guaranteed leads.”

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
