---
name: "51 Reply DMs"
description: "Draft reply DMs for common inbound threads."
department: "DMs"
number: 51
wave: A
model_tier: standard
---

# 51 Reply DMs

Draft reply DMs for common inbound threads.

## When to use

When an inbound DM thread needs a careful reply. Frequency: as threads arrive.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **DM thread so far** (required)
- Optional: extra notes for this run

## Method

1. Read the thread; identify intent and ICP fit signals.
2. Draft 2 replies: direct answer, and answer + next step (resource or booking link from context).
3. If not ICP, draft a polite decline or redirect.
4. Never invent pricing not in context; say “happy to cover on a call” if unknown.

## Output format

### Reply option 1
### Reply option 2
### Risk notes

## Worked example (Harborline Analytics)

Thread asked for timeline; reply gave a honest range from context engagement types and offered a 30-min discovery link.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
