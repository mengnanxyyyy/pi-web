#!/usr/bin/env node
"use strict";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getUnsupportedNodeVersionMessage, isNodeVersionSupported } = require("./node-version");

if (!isNodeVersionSupported(process.versions.node)) {
  console.error(getUnsupportedNodeVersionMessage(process.versions.node));
  process.exit(1);
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { spawn } = require("child_process");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require("path");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require("fs");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { parseLaunchOptions } = require("./pi-web-options");

const pkgDir = path.join(__dirname, "..");
const nextDir = path.join(pkgDir, ".next");

const { port, hostname, openBrowser } = parseLaunchOptions();
const loopbackHostnames = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
const passwordEnabled = Boolean(process.env.PI_WEB_PASSWORD);

function warnNonLoopback() {
  if (loopbackHostnames.has(hostname)) return;
  if (passwordEnabled) {
    console.warn(
      `Warning: pi-web is listening on ${hostname} with Basic Auth over HTTP. Use HTTPS or a trusted VPN to protect the password in transit.`,
    );
  } else {
    console.warn(
      `Warning: pi-web is listening on ${hostname} without authentication. Only use this on a trusted network.`,
    );
  }
}

function openBrowserWhenReady(child, url) {
  let browserOpened = false;
  child.stdout.on("data", (chunk) => {
    const text = chunk.toString();
    process.stdout.write(text);
    if (!openBrowser || browserOpened) return;
    // next start logs "✓ Ready"; the standalone server logs "- Local: ..."
    if (text.includes("Ready") || text.includes("Local:")) {
      browserOpened = true;
      const isWindows = process.platform === "win32";
      const isMac = process.platform === "darwin";
      const openCmd = isWindows ? "start" : isMac ? "open" : "xdg-open";
      const opener = spawn(openCmd, [url], {
        shell: isWindows,
        stdio: "ignore",
        detached: true,
      });

      opener.on("error", (error) => {
        console.warn(`Could not open browser automatically: ${error.message}`);
      });

      opener.unref();
    }
  });
}

// Production packages ship as a self-contained standalone artifact:
// .next/standalone/server.js runs directly with node — no next CLI, no
// dependency install at runtime. Reads PORT / HOSTNAME from the environment.
const standaloneServer = path.join(nextDir, "standalone", "server.js");
if (!fs.existsSync(standaloneServer)) {
  console.error(
    "Build artifacts not found. Run `npm run build` in the source tree (next.config.ts must have output: \"standalone\").",
  );
  process.exit(1);
}

warnNonLoopback();
const child = spawn(process.execPath, [standaloneServer], {
  cwd: path.join(nextDir, "standalone"),
  stdio: ["inherit", "pipe", "inherit"],
  env: { ...process.env, PORT: port, HOSTNAME: hostname, PI_WEB_HOSTNAME: hostname },
});
openBrowserWhenReady(child, `http://${hostname}:${port}`);
child.on("exit", (code) => process.exit(code ?? 0));
process.stdin.resume(); // keep alive until the child exits
