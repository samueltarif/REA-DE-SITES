import fs from "node:fs";
import path from "node:path";

const ROOTS = ["src", "scripts", "tests"];
const LOGIC_EXTS = new Set([".ts", ".tsx", ".js", ".mjs"]);
const IGNORE_DIRS = new Set(["node_modules", ".next", "dist", "coverage"]);
const MAX_LOGIC_LINES = 200;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (LOGIC_EXTS.has(path.extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

const files = ROOTS.flatMap((r) => walk(r));
const violations = [];

for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).length;
  if (lines > MAX_LOGIC_LINES) {
    violations.push({ file, lines });
  }
}

console.log(`Checked ${files.length} logic files (limit ${MAX_LOGIC_LINES} lines).`);
if (violations.length > 0) {
  for (const v of violations) {
    console.error(`VIOLATION: ${v.file} -> ${v.lines} lines`);
  }
  process.exit(1);
}
console.log("PASS: All logic files within 200-line limit.");
