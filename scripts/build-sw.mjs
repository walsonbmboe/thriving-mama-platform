/*
 * Runs after `next build` (npm "postbuild"). Writes out/sw.js with the exact
 * list of files the crisis and offline pages need, so they work offline.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const OUT = "out";
if (!fs.existsSync(OUT)) {
  console.error("build-sw: no out/ folder. Run next build first.");
  process.exit(1);
}

// Pages that must open with no connection. [url, file in out/]
const PAGES = [
  ["/offline", "offline.html"],
  ["/crisis", "crisis.html"],
  ["/mother/crisis-support", "mother/crisis-support.html"],
  ["/", "index.html"],
];

const COUNTRIES = ["CM", "NG", "GH", "ZA", "GB", "FR", "XX"];

const assets = new Set([
  "/manifest.webmanifest",
  "/logo.jpeg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/images/illustrations/ai-coach-bloom.svg",
]);
const pageUrls = [];
const hash = crypto.createHash("sha256");

for (const [url, file] of PAGES) {
  const full = path.join(OUT, file);
  if (!fs.existsSync(full)) {
    console.warn(`build-sw: missing ${file}, skipped`);
    continue;
  }
  const html = fs.readFileSync(full, "utf8");
  hash.update(html);
  pageUrls.push(url);
  // Page data used when moving between pages inside the app.
  const txt = file.replace(/\.html$/, ".txt");
  if (fs.existsSync(path.join(OUT, txt))) assets.add("/" + txt.replace(/\\/g, "/"));
  // The JavaScript, CSS and fonts this page loads.
  for (const m of html.matchAll(/\/_next\/static\/[A-Za-z0-9_\-./~]+\.(?:js|css|woff2)/g)) assets.add(m[0]);
}

const precache = [...pageUrls, ...[...assets].sort()];
const hotlines = COUNTRIES.map((c) => `/.netlify/functions/hotlines?countryCode=${c}`);
const version = hash.update(precache.join("\n")).digest("hex").slice(0, 12);

const template = fs.readFileSync("scripts/sw-template.js", "utf8");
const sw = template
  .replace("__VERSION__", version)
  .replace("__PRECACHE__", JSON.stringify(precache, null, 2))
  .replace("__HOTLINES__", JSON.stringify(hotlines, null, 2));

fs.writeFileSync(path.join(OUT, "sw.js"), sw, "utf8");
console.log(`build-sw: out/sw.js v${version}, ${precache.length} files + ${hotlines.length} hotline lists precached`);
