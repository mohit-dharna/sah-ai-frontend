import fs from "node:fs";
import path from "node:path";

/**
 * Theme guardrail: scans `src/` (excluding theme directories and `globals.css`)
 * for hardcoded hex colors and `border-radius` / `borderRadius` values.
 */

const TARGET_DIR = "src";
const FILE_PATTERN = /\.(tsx?|css)$/;
const VIOLATION_PATTERN = /#[0-9a-fA-F]{3,8}\b|border-?radius\s*:/i;

const hits = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (fullPath.includes("theme")) {
        continue;
      }
      walk(fullPath);
      continue;
    }

    if (!FILE_PATTERN.test(entry.name) || fullPath.endsWith("globals.css")) {
      continue;
    }

    const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      if (VIOLATION_PATTERN.test(line)) {
        hits.push(`${fullPath}:${index + 1}: ${line.trim()}`);
      }
    });
  }
}

walk(TARGET_DIR);

if (hits.length > 0) {
  console.error(`Hardcoded theme values found:\n${hits.join("\n")}`);
  process.exit(1);
}

console.log("Theme guardrail passed: 0 violations.");
