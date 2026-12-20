export type SkillWave = "A" | "B" | "C";
export type SkillTier = "standard" | "light";

export type FormField = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number";
  required?: boolean;
  placeholder?: string;
};

export type SkillMeta = {
  number: number;
  id: string;
  name: string;
  department: string;
  departmentId: string;
  wave: SkillWave;
  description: string;
  frequency: string;
  modelTier: SkillTier;
  formFields: FormField[];
};

export const DEPARTMENTS = [
  { id: "01-market-intel", name: "Market Intel", range: [1, 7] as const },
  { id: "02-icp", name: "ICP", range: [8, 14] as const },
  { id: "03-profile", name: "Profile", range: [15, 21] as const },
  { id: "04-content", name: "Content", range: [22, 28] as const },
  { id: "05-lead-magnets", name: "Lead Magnets", range: [29, 35] as const },
  { id: "06-engagement", name: "Engagement", range: [36, 42] as const },
  { id: "07-inbound", name: "Inbound", range: [43, 49] as const },
  { id: "08-dms", name: "DMs", range: [50, 56] as const },
  { id: "09-events", name: "Events", range: [57, 63] as const },
  { id: "10-partnerships", name: "Partnerships", range: [64, 70] as const },
  { id: "11-qualification", name: "Qualification", range: [71, 77] as const },
  { id: "12-analytics", name: "Analytics", range: [78, 84] as const },
] as const;

const WAVE_A = new Set([
  4, 8, 9, 10, 14, 15, 17, 21, 22, 23, 24, 28, 29, 30, 37, 43, 50, 51, 71, 82,
]);

const WAVE_C = new Set([
  57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70,
]);

const SKILL_NAMES: Record<number, string> = {
  1: "Industry Map",
  2: "Competitor Snapshot",
  3: "Trend Brief",
  4: "Category Words",
  5: "Buyer Forums",
  6: "Event Calendar",
  7: "Intel Digest",
  8: "ICP Builder",
  9: "Persona Cards",
  10: "Pain Language",
  11: "Buying Triggers",
  12: "Objection Map",
  13: "Segment Prioritizer",
  14: "ICP Scorecard",
  15: "Headline Writer",
  16: "About Section",
  17: "Profile Rewrite",
  18: "Banner Brief",
  19: "Featured Layout",
  20: "Experience Bullets",
  21: "Proof Block",
  22: "Post Ideas",
  23: "Hook Writer",
  24: "Post Drafts",
  25: "Carousel Outline",
  26: "Content Calendar",
  27: "Repurpose Pack",
  28: "Voice Guide",
  29: "Magnet Ideas",
  30: "Resource Builder",
  31: "Landing Copy",
  32: "Opt-in Sequence",
  33: "Checklist Pack",
  34: "Case Study Brief",
  35: "Magnet CTA",
  36: "Comment Angles",
  37: "Reply Writer",
  38: "Thread Starter",
  39: "Engagement Plan",
  40: "Social Proof Ask",
  41: "Warm Intro Script",
  42: "Follow-up Nudge",
  43: "Inbound Router",
  44: "Interest Triage",
  45: "Lead Capture Notes",
  46: "Hand-raise Reply",
  47: "Resource Fulfillment",
  48: "Inbound SLA",
  49: "Conversation Starter",
  50: "Resource DM",
  51: "Reply DMs",
  52: "Connection Note",
  53: "Value Drop DM",
  54: "Meeting Ask",
  55: "Breakup DM",
  56: "Reactivation DM",
  57: "Event Target List",
  58: "Talk Track",
  59: "Booth Follow-up",
  60: "Webinar Invite",
  61: "Panel Prep",
  62: "Meetup Opener",
  63: "Event Debrief",
  64: "Partner ICP",
  65: "Co-marketing Brief",
  66: "Referral Ask",
  67: "Joint Offer",
  68: "Partner Outreach",
  69: "Alliance Notes",
  70: "Partner Scorecard",
  71: "Lead Qualifier",
  72: "Discovery Agenda",
  73: "Fit Memo",
  74: "Handover Notes",
  75: "Disqualify Script",
  76: "BANT-lite Check",
  77: "Next-step Planner",
  78: "Post Performance",
  79: "Topic Winners",
  80: "DM Conversion",
  81: "Pipeline Snapshot",
  82: "Monthly Report",
  83: "Funnel View",
  84: "Cost Per Call",
};

const DESCRIPTIONS: Record<number, string> = {
  4: "Turn buyer language into category words and phrases you can use in headlines and posts.",
  8: "Build a clear Ideal Customer Profile from your Lead Gen Context.",
  9: "Create 2–3 buyer persona cards with goals, fears, and buying cues.",
  10: "Extract and sharpen pain language buyers actually use.",
  14: "Score leads against your ICP with a simple weighted scorecard.",
  15: "Write LinkedIn headline options that match ICP and proof.",
  17: "Rewrite About and key profile sections in your voice.",
  21: "Turn delivery proof into short, honest proof blocks.",
  22: "Generate a batch of post ideas tied to ICP pains and offers.",
  23: "Write opening hooks for posts without fake urgency.",
  24: "Draft full LinkedIn posts ready for human approval.",
  28: "Codify voice rules from sample posts and context.",
  29: "Propose lead magnet ideas that fit your offer and ICP.",
  30: "Outline a practical resource (checklist, worksheet, brief).",
  37: "Draft comment replies that stay useful and on-brand.",
  43: "Route inbound interest into next actions and owners.",
  50: "Draft a DM that delivers a resource and invites a reply.",
  51: "Draft reply DMs for common inbound threads.",
  71: "Qualify a lead against ICP and recommend next step.",
  82: "Build a monthly funnel report ending at booked calls.",
};

function departmentFor(n: number) {
  const dept = DEPARTMENTS.find((d) => n >= d.range[0] && n <= d.range[1]);
  if (!dept) throw new Error(`No department for skill ${n}`);
  return dept;
}

function waveFor(n: number): SkillWave {
  if (WAVE_A.has(n)) return "A";
  if (WAVE_C.has(n)) return "C";
  return "B";
}

function defaultFields(n: number): FormField[] {
  const common: FormField[] = [
    {
      name: "extraNotes",
      label: "Extra notes for this run",
      type: "textarea",
      placeholder: "Paste only what this skill needs. Strip sensitive details.",
    },
  ];

  const bySkill: Record<number, FormField[]> = {
    4: [
      {
        name: "sourcePhrases",
        label: "Phrases from calls, emails, or posts",
        type: "textarea",
        required: true,
      },
    ],
    8: [
      {
        name: "focusSegment",
        label: "Segment to prioritize (optional)",
        type: "text",
      },
    ],
    9: [
      {
        name: "personaCount",
        label: "How many personas (2 or 3)",
        type: "number",
        required: true,
        placeholder: "2",
      },
    ],
    10: [
      {
        name: "rawQuotes",
        label: "Buyer quotes or paraphrases",
        type: "textarea",
        required: true,
      },
    ],
    14: [
      {
        name: "leadBlurb",
        label: "Lead name, company, title, and notes",
        type: "textarea",
        required: true,
      },
    ],
    15: [
      {
        name: "currentHeadline",
        label: "Current LinkedIn headline",
        type: "textarea",
        required: true,
      },
    ],
    17: [
      {
        name: "currentAbout",
        label: "Current About / summary text",
        type: "textarea",
        required: true,
      },
    ],
    21: [
      {
        name: "proofFacts",
        label: "Proof facts you can stand behind (numbers, named outcomes)",
        type: "textarea",
        required: true,
      },
    ],
    22: [
      {
        name: "theme",
        label: "Theme or campaign focus (optional)",
        type: "text",
      },
      {
        name: "count",
        label: "How many ideas",
        type: "number",
        placeholder: "10",
      },
    ],
    23: [
      {
        name: "postAngle",
        label: "Post angle or draft topic",
        type: "textarea",
        required: true,
      },
    ],
    24: [
      {
        name: "brief",
        label: "Post brief (topic, proof, CTA)",
        type: "textarea",
        required: true,
      },
    ],
    28: [
      {
        name: "samplePosts",
        label: "2–3 sample posts that sound like you",
        type: "textarea",
        required: true,
      },
    ],
    29: [
      {
        name: "constraints",
        label: "Constraints (time to produce, format limits)",
        type: "textarea",
      },
    ],
    30: [
      {
        name: "magnetChoice",
        label: "Chosen magnet idea / working title",
        type: "text",
        required: true,
      },
    ],
    37: [
      {
        name: "originalComment",
        label: "Comment you want to reply to",
        type: "textarea",
        required: true,
      },
      {
        name: "yourPost",
        label: "Your post (optional context)",
        type: "textarea",
      },
    ],
    43: [
      {
        name: "inboundItems",
        label: "Inbound items (comments, DMs, form notes)",
        type: "textarea",
        required: true,
      },
    ],
    50: [
      {
        name: "recipientBlurb",
        label: "Who you are messaging and why",
        type: "textarea",
        required: true,
      },
      {
        name: "resourceName",
        label: "Resource name",
        type: "text",
        required: true,
      },
    ],
    51: [
      {
        name: "thread",
        label: "DM thread so far",
        type: "textarea",
        required: true,
      },
    ],
    71: [
      {
        name: "leadDetails",
        label: "Lead details and conversation notes",
        type: "textarea",
        required: true,
      },
    ],
    82: [
      {
        name: "monthStats",
        label: "Month stats (posts, leads, calls, notes)",
        type: "textarea",
        required: true,
      },
    ],
  };

  return [...(bySkill[n] ?? []), ...common];
}

export const SKILLS: SkillMeta[] = Array.from({ length: 84 }, (_, i) => {
  const number = i + 1;
  const dept = departmentFor(number);
  const name = SKILL_NAMES[number] ?? `Skill ${number}`;
  const wave = waveFor(number);
  return {
    number,
    id: `${String(number).padStart(2, "0")}-${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}`,
    name,
    department: dept.name,
    departmentId: dept.id,
    wave,
    description:
      DESCRIPTIONS[number] ??
      `${name} for the ${dept.name} department. Uses leadgen-context.md and user paste only.`,
    frequency: wave === "A" ? "Weekly or as needed" : "As needed",
    modelTier: [78, 79, 80, 81, 82, 83, 84, 43, 14].includes(number)
      ? "light"
      : "standard",
    formFields: defaultFields(number),
  };
});

export function getSkill(numberOrId: number | string): SkillMeta | undefined {
  if (typeof numberOrId === "number") {
    return SKILLS.find((s) => s.number === numberOrId);
  }
  return SKILLS.find((s) => s.id === numberOrId || String(s.number) === numberOrId);
}

export const FIRST_WEEK_ROUTE = [8, 15, 29, 24, 50] as const;
