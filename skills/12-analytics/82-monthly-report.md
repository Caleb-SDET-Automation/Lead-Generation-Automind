---
name: "82 Monthly Report"
description: "Build a monthly funnel report ending at booked calls."
department: "Analytics"
number: 82
wave: A
model_tier: light
---

# 82 Monthly Report

Build a monthly funnel report ending at booked calls.

## When to use

End of each month. Frequency: monthly.

## What Claude needs

- Always: the workspace `leadgen-context.md`
- **Month stats (posts, leads, calls, notes)** (required)
- Optional: extra notes for this run

## Method

1. Summarize posts published, leads logged, calls booked, and qualitative notes.
2. Attribute calls only when the user traced them; do not invent attribution.
3. Highlight two best-performing topics if data exists.
4. End with cost-per-call placeholder if token/tool cost is provided; else mark unknown.
5. Propose 3 experiments for next month.

## Output format

### Funnel snapshot
### What worked
### What to fix
### Next month experiments
### Open data gaps

## Worked example (Harborline Analytics)

Report showed 12 posts, 18 leads, 3 booked calls; refused to invent impression stats not pasted in.

## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in `leadgen-context.md` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.
