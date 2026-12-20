import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { SKILLS, getSkill, type SkillMeta } from "../../skills/catalog";

export type LoadedSkill = {
  meta: SkillMeta;
  /** Parsed front matter (name, description, department, number, wave, model_tier). */
  frontMatter: Record<string, unknown>;
  /** Markdown body without front matter. */
  body: string;
  /** Full raw file content. */
  raw: string;
};

export function listSkills(): SkillMeta[] {
  return SKILLS;
}

export function skillFilePath(meta: SkillMeta): string {
  return path.join(process.cwd(), "skills", meta.departmentId, `${meta.id}.md`);
}

export function loadSkillMarkdown(skillNumber: number): LoadedSkill {
  const meta = getSkill(skillNumber);
  if (!meta) {
    throw new Error(`Unknown skill number: ${skillNumber}`);
  }
  const file = skillFilePath(meta);
  if (!fs.existsSync(file)) {
    throw new Error(
      `Skill file missing for #${meta.number} ${meta.name}: ${file}. Run "npm run skills:generate".`,
    );
  }
  const raw = fs.readFileSync(file, "utf8");
  const parsed = matter(raw);
  return {
    meta,
    frontMatter: parsed.data as Record<string, unknown>,
    body: parsed.content.trim(),
    raw,
  };
}
