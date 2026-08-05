#!/usr/bin/env node
"use strict";
/**
 * Prepare the standalone production artifact for packaging.
 *
 * `next build` with `output: "standalone"` produces `.next/standalone/`
 * containing the traced server runtime (`server.js` + trimmed node_modules).
 * Two things are NOT included and must be copied in:
 *   - `.next/static`  → `.next/standalone/.next/static`  (client assets)
 *   - `public/`       → `.next/standalone/public`       (static files)
 *
 * Run after `next build`, before `npm pack`.
 */
import { cpSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const standaloneDir = join(root, ".next", "standalone");
const serverEntry = join(standaloneDir, "server.js");

if (!existsSync(serverEntry)) {
  console.error(
    "standalone artifact not found. Run `npm run build` first " +
      "(next.config.ts must have output: \"standalone\").",
  );
  process.exit(1);
}

// 1. client static assets
const staticSrc = join(root, ".next", "static");
const staticDest = join(standaloneDir, ".next", "static");
if (existsSync(staticSrc)) {
  rmSync(staticDest, { recursive: true, force: true });
  cpSync(staticSrc, staticDest, { recursive: true });
  console.log(`copied .next/static -> ${staticDest}`);
} else {
  console.warn("warning: .next/static not found, skipped");
}

// 2. public assets
const publicSrc = join(root, "public");
const publicDest = join(standaloneDir, "public");
if (existsSync(publicSrc)) {
  rmSync(publicDest, { recursive: true, force: true });
  cpSync(publicSrc, publicDest, { recursive: true });
  console.log(`copied public/ -> ${publicDest}`);
}

console.log(`standalone artifact ready at ${standaloneDir}`);
