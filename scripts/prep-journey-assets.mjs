// Prepares the Gemini-generated journey assets in /assets for the web, into /public/journey.
//   node scripts/prep-journey-assets.mjs
// For every 360° panorama: removes Gemini's sparkle watermark (bottom-right), blends the
// left/right edges so the 360 wrap has no visible seam, and saves a compressed JPG.
// To add or fix a scene, drop the PNG in /assets, add/adjust its line in PANOS, re-run.
import sharp from "sharp";
import { copyFile, mkdir, access } from "node:fs/promises";
import path from "node:path";

const SRC = "assets";
const OUT = "public/journey";

// source file in /assets  →  name served from /journey/
// NOTE: 2023.jpg has no source in /assets any more; keep public/journey/2023.jpg until a new 2023.png is added.
const PANOS = [
  ["hall-ideas.png", "hall-ideas.jpg"],
  ["hall-action.png", "hall-action.jpg"],
  ["hall-outcome.png", "hall-outcome.jpg"],
  ["2020.png", "2020.jpg"],
  ["2021.png", "2021.jpg"],
  ["2022.png", "2022.jpg"],
  ["2026.png", "2026.jpg"],
  ["2027.png", "2027.jpg"],
  // add when generated, e.g. ["2023.png", "2023.jpg"],
];

const exists = (p) => access(p).then(() => true, () => false);

async function patchWatermark(img, W, H) {
  // sparkle sits ~(96%, 92.5%) of the frame; cover it with the floor just left of it, feathered
  const s = Math.round(W * 0.05), cx = Math.round(W * 0.9615), cy = Math.round(H * 0.9245);
  const box = { left: cx - (s >> 1), top: Math.min(H - s, cy - (s >> 1)), width: s, height: s };
  const donor = await sharp(img).extract({ ...box, left: box.left - Math.round(s * 1.2) }).raw().toBuffer();
  const mask = Buffer.from(
    `<svg width="${s}" height="${s}"><defs><radialGradient id="g"><stop offset="55%" stop-color="#fff"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="${s}" height="${s}" fill="url(#g)"/></svg>`
  );
  const patch = await sharp(donor, { raw: { width: s, height: s, channels: 3 } })
    .ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  return sharp(img).composite([{ input: patch, left: box.left, top: box.top }]).toBuffer();
}

function blendSeam(buf, W, H, C) {
  // both edges fade toward their mirrored average, so column 0 and column W-1 meet exactly
  const w = Math.round(W * 0.035);
  for (let y = 0; y < H; y++) {
    const row = y * W * C;
    for (let d = 0; d < w; d++) {
      const k = 1 - d / w, L = row + d * C, R = row + (W - 1 - d) * C;
      for (let c = 0; c < C; c++) {
        const avg = (buf[L + c] + buf[R + c]) / 2;
        buf[L + c] += (avg - buf[L + c]) * k;
        buf[R + c] += (avg - buf[R + c]) * k;
      }
    }
  }
  return buf;
}

await mkdir(OUT, { recursive: true });

for (const [src, dst] of PANOS) {
  const file = path.join(SRC, src);
  if (!(await exists(file))) { console.warn(`skip  ${src} (missing)`); continue; }
  const raw0 = await sharp(file).removeAlpha().toBuffer();
  const { width: W, height: H } = await sharp(raw0).metadata();
  const clean = await patchWatermark(raw0, W, H);
  const { data, info } = await sharp(clean).raw().toBuffer({ resolveWithObject: true });
  blendSeam(data, info.width, info.height, info.channels);
  await sharp(data, { raw: info }).jpeg({ quality: 90, mozjpeg: true }).toFile(path.join(OUT, dst));
  console.log(`ok    ${src} → ${OUT}/${dst}  (${W}×${H})`);
}

// hero tower: video as-is, plus the PNG (its opening frame) as a full-resolution poster
const HERO_VIDEO = "hero-new.mp4 (2).mp4", HERO_POSTER = "hero-new.png.png";
if (await exists(path.join(SRC, HERO_VIDEO))) {
  await copyFile(path.join(SRC, HERO_VIDEO), path.join(OUT, "hero.mp4"));
  console.log(`ok    ${HERO_VIDEO} → ${OUT}/hero.mp4`);
}
if (await exists(path.join(SRC, HERO_POSTER))) {
  const raw = await sharp(path.join(SRC, HERO_POSTER)).removeAlpha().toBuffer();
  const { width: W, height: H } = await sharp(raw).metadata();
  await sharp(await patchWatermark(raw, W, H)).jpeg({ quality: 90, mozjpeg: true }).toFile(path.join(OUT, "hero-poster.jpg"));
  console.log(`ok    ${HERO_POSTER} → ${OUT}/hero-poster.jpg  (${W}×${H})`);
}
