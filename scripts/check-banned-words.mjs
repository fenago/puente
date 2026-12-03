// Fails if site copy uses words the PRD bans (Part 5, Strategic Guardrails #1).
// Run with: npm run check
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const BANNED = [/\bloans?\b/i, /\blenders?\b/i, /\bborrow/i, /\bAPR\b/, /interest rate/i, /guaranteed/i, /no credit check/i, /free money/i, /\bpréstamos?\b/i];

// Phrases where a banned word is allowed: saying it is NOT a loan, the FAQ question, and a cited survey stat.
const ALLOWED = [
  /not a loan/gi,
  /is this a loan\??/gi,
  /than a bank loan/gi,
  /lenders don't approve financing/gi,
  /¿Esto es un préstamo\?/gi,
  /no es un préstamo/gi,
];

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(html|js)$/.test(name)) files.push(p);
  }
})("site");

let problems = 0;
for (const file of files) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    let text = line;
    for (const a of ALLOWED) text = text.replace(a, "");
    for (const b of BANNED) {
      if (b.test(text)) {
        problems++;
        console.error(`${file}:${i + 1}: banned word ${b} -> ${line.trim().slice(0, 120)}`);
      }
    }
  });
}
if (problems) {
  console.error(`\n${problems} banned-word problem(s). See docs/puente-capital-master-prd.md, Part 5, guardrail 1.`);
  process.exit(1);
}
console.log(`Banned-word check passed (${files.length} files).`);
