#!/usr/bin/env node
/**
 * Exports /cv to public/Arnas-Lebedevas-CV.pdf with the Chrome or Edge
 * already installed on this machine (no Puppeteer/Playwright dependency).
 *
 *   npm run cv:pdf            # builds, then exports
 *   CHROME_PATH=... npm run cv:pdf   # use a specific browser binary
 *
 * Fails if the PDF is not exactly one page.
 */
import { spawn, execFileSync } from "node:child_process";
import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { tmpdir } from "node:os";

const PORT = Number(process.env.CV_PORT ?? 3999);
const OUT = resolve("public/Arnas-Lebedevas-CV.pdf");
const URL = `http://localhost:${PORT}/cv`;

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error("No Chrome or Edge found. Set CHROME_PATH to a Chromium-based browser.");
  return found;
}

async function waitFor(url, ms = 30_000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server did not answer at ${url}`);
}

if (!existsSync(".next/BUILD_ID")) throw new Error("No production build. Run `npm run build` first.");

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
  stdio: "ignore",
});

try {
  await waitFor(URL);
  const profile = resolve(tmpdir(), `cv-export-${process.pid}`);
  mkdirSync(profile, { recursive: true });
  execFileSync(findBrowser(), [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    `--user-data-dir=${profile}`,
    "--no-pdf-header-footer",
    "--virtual-time-budget=5000",
    `--print-to-pdf=${OUT}`,
    URL,
  ], { stdio: "ignore", timeout: 60_000 });

  const pdf = readFileSync(OUT, "latin1");
  const pages = (pdf.match(/\/Type\s*\/Page(?![a-z])/g) ?? []).length;
  if (pdf.length < 20_000) throw new Error("PDF looks empty: check that /cv renders.");
  if (pages !== 1) throw new Error(`CV is ${pages} pages; it must fit on one. Shorten content in src/content/profile.ts.`);
  console.log(`Wrote ${OUT} (1 page, ${(pdf.length / 1024).toFixed(0)} KB)`);
} finally {
  server.kill();
}
