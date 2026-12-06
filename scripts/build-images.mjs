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

// App icons for the PWA (home screen, splash screen), made from the logo.
const CREAM = { r: 255, g: 248, b: 242, alpha: 1 };
async function buildIcons() {
  const logo = "public/logo.jpeg";
  if (!fs.existsSync(logo)) return;
  fs.mkdirSync("public/icons", { recursive: true });
  // Round logo on a cream square, like the site.
  const round = async (size, inset) => {
    const inner = Math.round(size * inset);
    const mask = Buffer.from(
      `<svg width="${inner}" height="${inner}"><circle cx="${inner / 2}" cy="${inner / 2}" r="${inner / 2}" fill="#fff"/></svg>`
    );
    const circle = await sharp(logo).resize(inner, inner).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
    return sharp({ create: { width: size, height: size, channels: 4, background: CREAM } })
      .composite([{ input: circle, gravity: "center" }])
      .png();
  };
  await (await round(192, 0.9)).toFile("public/icons/icon-192.png");
  await (await round(512, 0.9)).toFile("public/icons/icon-512.png");
  // "Maskable": phones crop icons to their own shape, so keep the logo in the safe middle 70%.
  await (await round(512, 0.7)).toFile("public/icons/maskable-512.png");
  await (await round(180, 0.9)).toFile("public/icons/apple-touch-icon.png");
  console.log("icons: public/icons/{icon-192,icon-512,maskable-512,apple-touch-icon}.png");
}
await buildIcons();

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
