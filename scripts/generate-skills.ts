/**
 * Generates skill Markdown files from the catalog.
 * Wave A skills get full original Automind content; B/C get structured stubs.
 */
import fs from "node:fs";
import path from "node:path";
import { SKILLS, type SkillMeta } from "../skills/catalog";

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "skills");

const EXAMPLE_COMPANY = "Harborline Analytics";

function frontMatter(skill: SkillMeta): string {
  return `---
name: "${skill.number.toString().padStart(2, "0")} ${skill.name}"
description: "${skill.description.replace(/"/g, '\\"')}"
department: "${skill.department}"
number: ${skill.number}
wave: ${skill.wave}
model_tier: ${skill.modelTier}
---`;
}

function qualityChecks(): string {
  return `## Quality checks

- Use only competitors, customers, statistics, and quotes supplied in \`leadgen-context.md\` or the user paste.
- Never invent market sizes, win rates, logos, or testimonials.
- Do not suggest scraping LinkedIn, auto-sending DMs, auto-connecting, or auto-engaging.
- Keep claims inside the Rules section of the context file.
- If input is too thin, say what is missing instead of filling gaps with fiction.
- Flag any line that would require human verification before posting.`;
}

function fieldsList(skill: SkillMeta): string {
  const lines = skill.formFields
    .filter((f) => f.name !== "extraNotes")
    .map((f) => `- **${f.label}**${f.required ? " (required)" : ""}`);
  return [
    "- Always: the workspace \`leadgen-context.md\`",
    ...lines,
    "- Optional: extra notes for this run",
  ].join("\n");
}

function waveABody(skill: SkillMeta): string {
  const bodies: Record<number, string> = {
    4: `## When to use

Use when you need shared vocabulary for headlines, posts, and magnets. Frequency: once at setup, then after major ICP changes.

## What Claude needs

${fieldsList(skill)}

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

## Worked example (${EXAMPLE_COMPANY})

Input phrases included “our pipeline review is chaos” and “we need foresight, not more dashboards.”
Output emphasized *pipeline review chaos*, *foresight not dashboards*, and avoided inventing market share.`,

    8: `## When to use

Use at onboarding and whenever the offer or market focus changes. Frequency: once, then quarterly review.

## What Claude needs

${fieldsList(skill)}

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

## Worked example (${EXAMPLE_COMPANY})

Context named mid-market ops leaders. Output kept that scope and refused to invent a “$4B TAM.”`,

    9: `## When to use

After ICP Builder, when content and DMs need human faces. Frequency: after ICP updates.

## What Claude needs

${fieldsList(skill)}

## Method

1. Build 2–3 personas from titles and buyer language in context.
2. For each: role, day job pressure, what “good” looks like, words they use, words to avoid.
3. Do not invent personal biographies or fake quotes.
4. Map each persona to one content theme and one magnet angle.

## Output format

One card per persona:

| Field | Content |
| --- | --- |
| Name label | Role-based label only (e.g. Growth Lead Priya) |
| Goals | … |
| Pressures | … |
| Language | … |
| Content theme | … |

## Worked example (${EXAMPLE_COMPANY})

Two personas: Ops Director and Founder-CEO, language pulled only from context buyer phrases.`,

    10: `## When to use

Before major content or DM sprints. Frequency: monthly or after a batch of sales calls.

## What Claude needs

${fieldsList(skill)}

## Method

1. Separate real quotes/paraphrases from internal jargon.
2. Rewrite for clarity without adding new claims.
3. Rank pains by how often they appear in the paste + context.
4. Produce “say this / not that” pairs.

## Output format

| Pain (buyer words) | Sharpened line | Say this | Not that |
| --- | --- | --- | --- |

Short ranked list of top 5 pains.

## Worked example (${EXAMPLE_COMPANY})

Turned “reporting takes forever every Monday” into a sharpened line without inventing hours saved.`,

    14: `## When to use

When logging or reviewing a lead. Frequency: per lead or weekly triage.

## What Claude needs

${fieldsList(skill)}

## Method

1. Build a weighted scorecard from ICP fields in context (fit, timing, authority, clarity of need).
2. Score only on evidence in the lead blurb; mark unknown as unknown.
3. Recommend: pursue, nurture, or disqualify — with one next step.
4. Never invent company revenue or headcount.

## Output format

| Criterion | Weight | Score 1–5 | Evidence |
| --- | --- | --- | --- |

**Total**, **Recommendation**, **Next step**, **Missing data**.

## Worked example (${EXAMPLE_COMPANY})

Lead was a COO at a 40-person B2B firm; score reflected title fit and noted missing budget evidence.`,

    15: `## When to use

When refreshing the LinkedIn profile for ICP clarity. Frequency: at setup and after offer changes.

## What Claude needs

${fieldsList(skill)}

## Method

1. Compare current headline to ICP titles and proof in context.
2. Draft 6 headline options under LinkedIn’s practical length (~220 characters awareness).
3. Mix formula styles: outcome + who helped; who you help + proof; plain role + specialty.
4. Reject hype, guaranteed results, and automation claims banned in Rules.

## Output format

Numbered headline options with a one-line rationale each. Mark a recommended #1.

## Worked example (${EXAMPLE_COMPANY})

Recommended a clear “ops analytics for mid-market teams” headline over buzzword stacks.`,

    17: `## When to use

When the About section does not match ICP or voice. Frequency: after headline and proof are settled.

## What Claude needs

${fieldsList(skill)}

## Method

1. Structure: who you help → problem → approach → proof → CTA (booking or magnet).
2. Mirror Voice and Rules from context.
3. Keep paragraphs short; no invented metrics.
4. Provide one full rewrite plus a shorter alternate.

## Output format

### Full About rewrite
### Short alternate
### Lines to verify with a human before publishing

## Worked example (${EXAMPLE_COMPANY})

Used only the three approved proof results from context; flagged any number not in context.`,

    21: `## When to use

When you need reusable proof for posts, profile, and DMs. Frequency: whenever new approved results appear.

## What Claude needs

${fieldsList(skill)}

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

## Worked example (${EXAMPLE_COMPANY})

Converted “cut Monday reporting from half a day to under an hour” into three length variants without adding a fake ROI %.`,

    22: `## When to use

Weekly content planning. Frequency: weekly.

## What Claude needs

${fieldsList(skill)}

## Method

1. Generate ideas across: pain, proof, process, point-of-view, invite-to-resource.
2. Tie each idea to ICP language and offers/magnets from context.
3. Skip topics listed under Rules → Topics we avoid.
4. Include a suggested format (text, carousel outline, short story).

## Output format

| # | Idea | Angle | Format | CTA type |
| --- | --- | --- | --- | --- |

Top 3 to draft this week.

## Worked example (${EXAMPLE_COMPANY})

Ten ideas; top three centered on pipeline review chaos and honest AI drafting limits.`,

    23: `## When to use

Right before drafting a post. Frequency: per post.

## What Claude needs

${fieldsList(skill)}

## Method

1. Write 8 hooks for the given angle.
2. Vary openings: specific scene, contrarian-but-true, question, numbered tension.
3. Ban fake urgency, engagement bait, and invented stats.
4. Mark 2 hooks as safest for the stated voice.

## Output format

Numbered hooks with labels: safe / bold / question. Recommend two.

## Worked example (${EXAMPLE_COMPANY})

Rejected “I 10x’d pipeline in 7 days” because no such proof existed in context.`,

    24: `## When to use

When you are ready to draft posts for human approval and manual publishing. Frequency: weekly batch.

## What Claude needs

${fieldsList(skill)}

## Method

1. Draft 2–3 complete posts from the brief.
2. Follow Voice Guide / context voice; short paragraphs; one clear CTA.
3. CTA may invite comment, DM keyword, or booking link from context — never auto-send.
4. Add a quality checklist at the end of each draft.

## Output format

### Draft A / B / C
Full post text.

### Approval checklist
- Facts verified?
- Inside Rules?
- Human will copy-paste manually?

## Worked example (${EXAMPLE_COMPANY})

Three drafts on “foresight not more dashboards,” each ending with a booking CTA from context.`,

    28: `## When to use

Early in setup and after voice drifts. Frequency: once, then as needed.

## What Claude needs

${fieldsList(skill)}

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

## Worked example (${EXAMPLE_COMPANY})

Captured plain B2B tone; banned “synergy” and “guaranteed leads.”`,

    29: `## When to use

When you need a lead magnet that supports booked calls. Frequency: at setup and quarterly.

## What Claude needs

${fieldsList(skill)}

## Method

1. Propose 6 magnet ideas that a founder can ship without a huge content team.
2. For each: format, promise, effort to build, how it leads to a call.
3. Prefer checklists, scorecards, and worksheets over vague ebooks.
4. Respect constraints; do not invent research reports you cannot write.

## Output format

| Idea | Format | Promise | Effort | Path to call |
| --- | --- | --- | --- | --- |

Recommend one primary and one backup.

## Worked example (${EXAMPLE_COMPANY})

Primary: “ICP Fit Scorecard (1-page PDF)” with a discovery-call CTA.`,

    30: `## When to use

After choosing a magnet idea. Frequency: per magnet.

## What Claude needs

${fieldsList(skill)}

## Method

1. Outline sections, prompts for the reader, and a final “book a call if…” line.
2. Keep it actionable in under 15 minutes for the reader.
3. List assets the human must create (no fabricated screenshots or data).
4. Draft the title, subtitle, and one-page skeleton.

## Output format

### Title / subtitle
### Outline
### Reader prompts
### Build checklist for the human
### Suggested fulfillment DM (draft only)

## Worked example (${EXAMPLE_COMPANY})

Outlined a 1-page ICP scorecard with five scored rows and a booking CTA.`,

    37: `## When to use

When responding to comments on your posts. Frequency: daily/weekly engagement block.

## What Claude needs

${fieldsList(skill)}

## Method

1. Draft 3 reply options: short thanks+value, insightful add-on, soft invite to resource/call.
2. Stay humble; do not argue or invent facts.
3. Never promise a DM automation or scrape the commenter’s network.

## Output format

### Reply A / B / C
Plus a note on which to use if the commenter looks ICP-fit.

## Worked example (${EXAMPLE_COMPANY})

Reply options to “How do you keep AI drafts from sounding generic?” stayed practical and invited a resource.`,

    43: `## When to use

When several inbound comments/DMs/notes pile up. Frequency: daily triage.

## What Claude needs

${fieldsList(skill)}

## Method

1. Classify each item: hot lead, nurture, not-ICP, needs info, spam/irrelevant.
2. Assign a next action and owner role (operator / sales).
3. Suggest which LeadDesk skill to run next (e.g. 71, 50, 51).
4. Do not create fake contact details.

## Output format

| Item | Class | Next action | Owner | Next skill |
| --- | --- | --- | --- | --- |

Priority queue of the top 3.

## Worked example (${EXAMPLE_COMPANY})

Routed a COO asking about pricing to Lead Qualifier (71) before a meeting ask.`,

    50: `## When to use

First-week path and whenever sharing a magnet. Frequency: as leads appear; human sends manually.

## What Claude needs

${fieldsList(skill)}

## Method

1. Draft a short DM: context → resource → one question → soft call invite if natural.
2. Keep under ~800 characters when possible; no guilt trips.
3. Remind the operator: copy, paste, send manually — no automation.
4. Provide a subject-less opener and one follow-up if they reply “thanks.”

## Output format

### DM draft
### Follow-up if they engage
### Do not send if…

## Worked example (${EXAMPLE_COMPANY})

DM offered the ICP scorecard and asked which segment they were prioritizing this quarter.`,

    51: `## When to use

When an inbound DM thread needs a careful reply. Frequency: as threads arrive.

## What Claude needs

${fieldsList(skill)}

## Method

1. Read the thread; identify intent and ICP fit signals.
2. Draft 2 replies: direct answer, and answer + next step (resource or booking link from context).
3. If not ICP, draft a polite decline or redirect.
4. Never invent pricing not in context; say “happy to cover on a call” if unknown.

## Output format

### Reply option 1
### Reply option 2
### Risk notes

## Worked example (${EXAMPLE_COMPANY})

Thread asked for timeline; reply gave a honest range from context engagement types and offered a 30-min discovery link.`,

    71: `## When to use

Before booking or declining a call. Frequency: per promising lead.

## What Claude needs

${fieldsList(skill)}

## Method

1. Score against ICP scorecard logic (skill 14 style) using only provided notes.
2. List green flags, red flags, and unknowns.
3. Recommend: book, nurture with resource, or politely close.
4. Draft a short handover note for the call owner.

## Output format

**Fit summary** → **Flags** → **Recommendation** → **Handover note** → **Questions to ask on the call**

## Worked example (${EXAMPLE_COMPANY})

Qualified a Head of Growth at a 60-person SaaS firm as “book,” with unknowns on budget cycle.`,

    82: `## When to use

End of each month. Frequency: monthly.

## What Claude needs

${fieldsList(skill)}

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

## Worked example (${EXAMPLE_COMPANY})

Report showed 12 posts, 18 leads, 3 booked calls; refused to invent impression stats not pasted in.`,
  };

  return bodies[skill.number] ?? stubBody(skill);
}

function stubBody(skill: SkillMeta): string {
  return `## When to use

Use for **${skill.name}** in the ${skill.department} department. Frequency: ${skill.frequency}.

## What Claude needs

${fieldsList(skill)}

## Method

1. Read \`leadgen-context.md\` end to end before drafting.
2. Use only user-pasted inputs for facts not in context.
3. Produce the output format below in the user’s voice rules.
4. Run the quality checks; if a check fails, revise or ask for missing input.
5. Remind the operator that LinkedIn actions are manual copy-paste only.

## Output format

### Summary
Short paragraph.

### Deliverable
Structured bullets or a table suited to **${skill.name}**.

### Human next step
What the operator should do on LinkedIn or in the lead log (no automation).

## Worked example (${EXAMPLE_COMPANY})

Fictional ${EXAMPLE_COMPANY} run: show a realistic thin-but-honest output and note any missing inputs instead of inventing stats.
`;
}

function fileFor(skill: SkillMeta): string {
  const body = skill.wave === "A" ? waveABody(skill) : stubBody(skill);
  return `${frontMatter(skill)}

# ${skill.number.toString().padStart(2, "0")} ${skill.name}

${skill.description}

${body}

${qualityChecks()}
`;
}

function main() {
  for (const dept of new Set(SKILLS.map((s) => s.departmentId))) {
    fs.mkdirSync(path.join(OUT, dept), { recursive: true });
  }

  for (const skill of SKILLS) {
    const filePath = path.join(OUT, skill.departmentId, `${skill.id}.md`);
    fs.writeFileSync(filePath, fileFor(skill), "utf8");
  }

  console.log(`Wrote ${SKILLS.length} skills to ${OUT}`);
}

main();
