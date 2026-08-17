#!/usr/bin/env node
/**
 * Check that no impeccable live artifacts are about to be committed.
 *
 * Called from the pre-commit hook (and runnable manually). Exits non-zero
 * when the working tree carries live-mode residue that would pollute git or
 * a production build:
 *
 *   1. The injected <script> tag still present in app/layout.tsx
 *      (left behind when `live-server.mjs stop` was skipped).
 *   2. .impeccable/live/ runtime files (sessions/journals/receipts) tracked.
 *
 * Fixes:
 *   - Injected script:  node .pi/skills/impeccable/scripts/live-server.mjs stop
 *   - Tracked runtime:  git rm -r --cached .impeccable/live && echo '/.impeccable/live/' >> .gitignore
 */

import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const INJECT_MARKERS = ["impeccable-live", "localhost:8400/live.js"];
let failed = false;

function fail(msg) {
  failed = true;
  console.error(`✗ ${msg}`);
}

// 1. Injected script in layout.tsx (or any source file)
const layoutPath = join(root, "app", "layout.tsx");
if (existsSync(layoutPath)) {
  const src = readFileSync(layoutPath, "utf8");
  if (INJECT_MARKERS.some((m) => src.includes(m))) {
    fail(
      "app/layout.tsx still contains the impeccable live <script> injection.\n" +
      "  Run:  node .pi/skills/impeccable/scripts/live-server.mjs stop\n" +
      "  (it removes the tag; then commit again)."
    );
  }
}

// 2. Runtime files tracked in git
try {
  const tracked = execSync("git ls-files .impeccable/live/", { cwd: root, encoding: "utf8" }).trim();
  if (tracked) {
    fail(
      `Live runtime files are tracked (${tracked.split("\n").length} file(s)).\n` +
      "  Run:  git rm -r --cached .impeccable/live/ && echo '/.impeccable/live/' >> .gitignore\n" +
      "  then commit the cleanup first."
    );
  }
} catch {
  // git not available or not a repo — skip check
}

if (failed) {
  console.error("\n✗ Commit blocked: impeccable live artifacts detected. Clean up and retry.");
  process.exit(1);
}
console.log("✓ impeccable live check passed (no injection, no tracked runtime files).");
