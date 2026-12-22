/**
 * Regenerates public/og: 1200 by 630 share images cropped from our photos.
 * JPEG, because some chat apps can't preview WebP or files over 300 KB.
 * Usage: node scripts/build-share-images.mjs
 */
import { mkdir, readdir } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
// Next.js depends on sharp; resolve that copy instead of adding another.
const sharp = createRequire(require.resolve("next"))("sharp");

const images = new URL("../public/images/", import.meta.url).pathname;
const output = new URL("../public/og/", import.meta.url).pathname;
await mkdir(output, { recursive: true });

const photos = await readdir(`${images}destinations`);
const jobs = [
  [`${images}hero.webp`, "home"],
  ...photos.map((name) => [
    `${images}destinations/${name}`,
    name.replace(".webp", ""),
  ]),
];
for (const [source, name] of jobs) {
  const { size } = await sharp(source)
    .resize(1200, 630, { fit: "cover", position: "attention" })
    .jpeg({ quality: 72, mozjpeg: true })
    .toFile(`${output}${name}.jpg`);
  console.log(`${name}: ${Math.round(size / 1024)} KB`);
}
