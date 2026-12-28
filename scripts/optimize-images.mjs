// Builds the images served by the site from the originals in assets/images. Run it after adding or changing one.
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, "assets/images");
const target = path.join(root, "public");
const widths = JSON.parse(await readFile(path.join(root, "lib/image-widths.json"), "utf8"));

const pngs = async (folder) => (await readdir(path.join(source, folder), { recursive: true })).filter((file) => file.endsWith(".png")).map((file) => path.join(folder, file));

// Every width exists for every image, so the loader never asks for a missing file. Small originals are not enlarged.
for (const folder of ["projects", "profile"]) {
  await rm(path.join(target, folder), { recursive: true, force: true });
  for (const file of await pngs(folder)) {
    const output = path.join(target, file.replace(/\.png$/, ""));
    await mkdir(path.dirname(output), { recursive: true });
    await Promise.all(widths.map((width) => sharp(path.join(source, file)).resize({ width, withoutEnlargement: true }).webp({ quality: 84, effort: 5 }).toFile(`${output}-${width}.webp`)));
    if (path.basename(file).startsWith("covercard")) await shareImage(file);
  }
}

/** 1200×630 link preview: the cover on a background taken from its own corner. */
async function shareImage(file) {
  const input = path.join(source, file);
  const [r, g, b] = await sharp(input).extract({ left: 0, top: 0, width: 8, height: 8 }).resize(1, 1).removeAlpha().raw().toBuffer();
  const cover = await sharp(input).resize({ width: 760 }).extract({ left: 0, top: 60, width: 760, height: 630 }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: { r, g, b } } })
    .composite([{ input: cover, left: 220, top: 0 }]).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(target, path.dirname(file), "share.jpg"));
}

// Next.js serves app/icon.png at /icon.png, which the header also uses.
for (const [file, size] of [["app/icon.png", 192], ["app/apple-icon.png", 180], ["public/icon.png", 192]]) {
  await sharp(path.join(source, "icon.png")).resize(size).png({ palette: true, quality: 90 }).toFile(path.join(root, file));
}

// Hero crowd: remove the white background around each drawing and apply the site colors here, not in the browser.
const columns = 15;
const rows = 7;
const { data, info } = await sharp(path.join(source, "peeps/all-peeps.png")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const frameWidth = info.width / columns;
const frameHeight = info.height / rows;
const isWhite = (at) => data[at] > 248 && data[at + 1] > 248 && data[at + 2] > 248;
const bounds = [];
for (let index = 0; index < columns * rows; index += 1) {
  const left = (index % columns) * frameWidth;
  const top = Math.floor(index / columns) * frameHeight;
  const at = (x, y) => ((top + y) * info.width + left + x) * 4;
  const queue = [];
  const visit = (x, y) => {
    if (x < 0 || x >= frameWidth || y < 0 || y >= frameHeight || !isWhite(at(x, y)) || data[at(x, y) + 3] === 0) return;
    data[at(x, y) + 3] = 0;
    queue.push([x, y]);
  };
  for (let x = 0; x < frameWidth; x += 1) { visit(x, 0); visit(x, frameHeight - 1); }
  for (let y = 0; y < frameHeight; y += 1) { visit(0, y); visit(frameWidth - 1, y); }
  for (let head = 0; head < queue.length; head += 1) {
    const [x, y] = queue[head];
    visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1);
  }
  const box = [frameWidth, frameHeight, 0, 0];
  for (let y = 0; y < frameHeight; y += 1) for (let x = 0; x < frameWidth; x += 1) {
    if (data[at(x, y) + 3] < 24) continue;
    box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x + 1); box[3] = Math.max(box[3], y + 1);
  }
  bounds.push(box[0] < box[2] ? box : null);
}
const paper = [245, 242, 234];
const ink = [16, 45, 39];
for (let at = 0; at < data.length; at += 4) {
  if (data[at + 3] === 0) continue;
  const shade = Math.max(data[at], data[at + 1], data[at + 2]);
  if (!isWhite(at) && shade >= 210) continue;
  const strength = isWhite(at) ? 0 : (210 - shade) / 210;
  for (let channel = 0; channel < 3; channel += 1) data[at + channel] = Math.round(paper[channel] + (ink[channel] - paper[channel]) * strength);
}
await mkdir(path.join(target, "images/peeps"), { recursive: true });
await sharp(data, { raw: info }).png({ palette: true, colors: 16, effort: 10 }).toFile(path.join(target, "images/peeps/all-peeps.png"));
await writeFile(path.join(root, "components/ui/skiper-ui/peeps-bounds.json"), `${JSON.stringify(bounds)}\n`);
