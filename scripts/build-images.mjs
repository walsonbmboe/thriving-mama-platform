/*
 * Builds web-ready images from the full-size masters.
 *   npm run images
 *
 * Masters (large PNG/JPEG, not deployed) live in ThrivingMama-design-pack/ and public/.
 * Output goes to public/images/<folder>/<name>-<width>.(avif|webp), plus an
 * optional "-m" mobile crop for art direction (e.g. 4:3 hero on phones).
 *
 * To replace an image: drop the new master in place with the same name and run again.
 * All people shown are AI-generated (except Sharon's genuine photos); they are not real users.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PACK = "ThrivingMama-design-pack";

// crop: { left, top, width, height } in master pixels, for the mobile version.
const IMAGES = [
  { src: `${PACK}/hero-mother-baby.png`, out: "marketing/hero-mother-baby", widths: [640, 960, 1280], mobile: { left: 0, top: 70, width: 1280, height: 960 } },
  { src: `${PACK}/mothers-community.png`, out: "marketing/mothers-community", widths: [640, 1024, 1536] },
  { src: `${PACK}/pregnancy-wellbeing.png`, out: "marketing/pregnancy-wellbeing", widths: [640, 960, 1280] },
  { src: `${PACK}/family-support.png`, out: "marketing/family-support", widths: [640, 1024, 1536] },
  { src: `${PACK}/mother-self-care.png`, out: "auth/mother-self-care", widths: [600, 900, 1200] },
  { src: `${PACK}/onboarding-welcome.png`, out: "illustrations/onboarding-welcome", widths: [320, 640] },
  { src: `${PACK}/peer-connections.png`, out: "illustrations/peer-connections", widths: [480, 960] },
  { src: "public/sharon.jpeg", out: "about/sharon-mboe-teburg", widths: [400, 800] },
  { src: "public/sharon1.jpeg", out: "about/sharon-mboe-teburg-2", widths: [400, 800] },
];

const QUALITY = { avif: 50, webp: 72 };

async function write(pipeline, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await pipeline.toFile(file);
  return fs.statSync(file).size;
}

async function variants(input, base, widths) {
  for (const w of widths) {
    const resized = () => sharp(input).resize({ width: w, withoutEnlargement: true });
    const a = await write(resized().avif({ quality: QUALITY.avif }), `public/images/${base}-${w}.avif`);
    const b = await write(resized().webp({ quality: QUALITY.webp }), `public/images/${base}-${w}.webp`);
    console.log(`  ${base}-${w}  avif ${(a / 1024).toFixed(0)} KB  webp ${(b / 1024).toFixed(0)} KB`);
  }
}

for (const img of IMAGES) {
  if (!fs.existsSync(img.src)) {
    console.warn(`skip (missing): ${img.src}`);
    continue;
  }
  const meta = await sharp(img.src).metadata();
  console.log(`${img.src} (${meta.width}x${meta.height})`);
  await variants(img.src, img.out, img.widths);
  if (img.mobile) {
    const cropped = await sharp(img.src).extract(img.mobile).toBuffer();
    await variants(cropped, `${img.out}-m`, [640, 960]);
  }
}
