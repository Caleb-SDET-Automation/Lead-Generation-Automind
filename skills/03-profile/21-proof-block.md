---
name: "21 Proof Block"
description: "Turn delivery proof into short, honest proof blocks."
department: "Profile"
number: 21
wave: A
model_tier: standard
---

# 21 Proof Block

Turn delivery proof into short, honest proof blocks.

## When to use

When you need reusable proof for posts, profile, and DMs. Frequency: whenever new approved results appear.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Proof facts you can stand behind (numbers, named outcomes)** (required)
- Optional: extra notes for this run

## Method

1. Accept only facts the user can stand behind.
2. Turn each into a short proof block: context → action → result → caveat if needed.
3. Produce variants for profile, post, and DM length.
4. Strip anything that sounds like a guarantee.

## Output format

For each proof fact:

| Use | Text |
| --- | --- |
| Profile | … |
| Post | … |
| DM | … |

## Worked example (Harborline Analytics)

Converted “cut Monday reporting from half a day to under an hour” into three length variants without adding a fake ROI %.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
