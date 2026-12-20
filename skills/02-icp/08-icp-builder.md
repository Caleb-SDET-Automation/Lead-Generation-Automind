---
name: "08 ICP Builder"
description: "Build a clear Ideal Customer Profile from your Lead Gen Context."
department: "ICP"
number: 8
wave: A
model_tier: standard
---

# 08 ICP Builder

Build a clear Ideal Customer Profile from your Lead Gen Context.

## When to use

Use at onboarding and whenever the offer or market focus changes. Frequency: once, then quarterly review.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Segment to prioritize (optional)**
- Optional: extra notes for this run

## Method

1. Extract target industries, sizes, titles, and anti-ICP from context.
2. Tighten into a one-page ICP: include, exclude, buying situation, success signal.
3. If a focus segment is provided, prioritize it without inventing adjacent markets.
4. List open questions the human must confirm from real calls.
5. End with a “do not chase” list grounded only in anti-ICP.

## Output format

### ICP snapshot
- **Primary ICP**
- **Secondary ICP** (only if supported by context)
- **Anti-ICP**
- **Buying situation**
- **Success signal for a good lead**

### Open questions
Numbered list.

## Worked example (Harborline Analytics)

Context named mid-market ops leaders. Output kept that scope and refused to invent a “$4B TAM.”

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
