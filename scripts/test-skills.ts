/**
 * Verifies every Wave A skill file exists and has the required sections.
 * Exits non-zero on any failure.
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { SKILLS } from "../skills/catalog";

const ROOT = path.join(__dirname, "..");

const REQUIRED_SECTIONS = [
  "When to use",
  "Method",
  "Output format",
  "Quality checks",
] as const;

function hasSection(body: string, title: string): boolean {
  const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^#{2,3}\\s+${escaped}\\s*$`, "im").test(body);
}

function main() {
  const waveA = SKILLS.filter((s) => s.wave === "A");
  let failures = 0;

  console.log(`Checking ${waveA.length} Wave A skill files...\n`);

  for (const skill of waveA) {
    const label = `#${String(skill.number).padStart(2, "0")} ${skill.name}`;
    const file = path.join(ROOT, "skills", skill.departmentId, `${skill.id}.md`);
    const problems: string[] = [];

    if (!fs.existsSync(file)) {
      problems.push(`file missing (${path.relative(ROOT, file)}); run "npm run skills:generate"`);
    } else {
      const parsed = matter(fs.readFileSync(file, "utf8"));
      if (Number(parsed.data.number) !== skill.number) {
        problems.push("front matter `number` does not match catalog");
      }
      if (parsed.data.wave !== "A") problems.push("front matter `wave` is not A");
      for (const section of REQUIRED_SECTIONS) {
        if (!hasSection(parsed.content, section)) {
          problems.push(`missing section "${section}"`);
        }
      }
    }

    if (problems.length === 0) {
      console.log(`PASS  ${label}`);
    } else {
      failures++;
      console.log(`FAIL  ${label}`);
      for (const p of problems) console.log(`        - ${p}`);
    }
  }

  console.log(
    `\n${waveA.length - failures}/${waveA.length} passed${failures ? `, ${failures} failed` : ""}.`,
  );
  process.exit(failures === 0 ? 0 : 1);
}

main();
