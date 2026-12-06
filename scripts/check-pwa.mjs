// Quick check after `npm run build`: every precached file exists and the PWA tags are in the HTML.
import fs from "node:fs";

const sw = fs.readFileSync("out/sw.js", "utf8");
const list = JSON.parse(sw.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1]);
const pages = { "/": "index.html", "/offline": "offline.html", "/crisis": "crisis.html", "/mother/crisis-support": "mother/crisis-support.html" };
let missing = 0;
for (const u of list) {
  const f = "out" + (pages[u] ? "/" + pages[u] : u);
  if (!fs.existsSync(f)) {
    missing++;
    console.log("MISSING", u);
  }
}
console.log(`${list.length} precached, ${missing} missing`);
for (const f of ["out/manifest.webmanifest", "out/icons/icon-192.png", "out/icons/icon-512.png", "out/icons/maskable-512.png", "out/icons/apple-touch-icon.png"]) {
  console.log(fs.existsSync(f) ? "ok     " : "MISSING", f);
}
const html = fs.readFileSync("out/index.html", "utf8");
console.log("manifest link:", html.includes('rel="manifest"'), "| theme-color:", html.includes("theme-color"), "| apple icon:", html.includes("apple-touch-icon"));
JSON.parse(fs.readFileSync("out/manifest.webmanifest", "utf8"));
console.log("manifest JSON: valid");
process.exit(missing ? 1 : 0);
