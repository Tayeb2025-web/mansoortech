const fs = require("node:fs/promises");
const path = require("node:path");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const { parse } = require("next/dist/compiled/node-html-parser");

async function main() {
  const out = path.resolve(__dirname, "../out");
  const directory = path.join(out, "products");
  const assets = new Set();
  let pages = 0,
    imageNodes = 0;
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const html = await fs.readFile(
      path.join(directory, entry.name, "index.html"),
      "utf8",
    );
    const images = parse(html).querySelectorAll(".product-gallery img");
    assert(images.length, `Missing gallery: ${entry.name}`);
    for (const image of images) {
      const src = image.getAttribute("src");
      assert(
        src?.startsWith("/images/"),
        `Unprocessed gallery image on ${entry.name}: ${src}`,
      );
      assert(
        image.getAttribute("class")?.includes("gallery-image-cutout"),
        `Missing cutout style on ${entry.name}`,
      );
      assets.add(src);
      imageNodes++;
    }
    pages++;
  }
  assert(pages > 0, "No product galleries checked");
  const inspected = [];
  for (const src of assets) {
    const file = path.resolve(out, "." + src);
    assert(file.startsWith(out + path.sep), "Invalid asset path");
    const metadata = await sharp(file).metadata();
    assert(metadata.hasAlpha, `Opaque gallery image: ${src}`);
    const { data, info } = await sharp(file)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const alpha = (x, y) =>
      data[(y * info.width + x) * info.channels + info.channels - 1];
    assert(
      [
        alpha(0, 0),
        alpha(info.width - 1, 0),
        alpha(0, info.height - 1),
        alpha(info.width - 1, info.height - 1),
      ].every((a) => a === 0),
      `Background remains in image corners: ${src}`,
    );
    inspected.push({
      src,
      width: metadata.width,
      height: metadata.height,
      transparent: true,
    });
  }
  const report = { pages, imageNodes, assets: inspected };
  await fs.writeFile(
    path.resolve(__dirname, "../test-results/gallery-validation.json"),
    JSON.stringify(report, null, 2),
  );
  console.log(
    "PASS: all current product galleries and thumbnails use transparent assets.",
  );
  console.log(JSON.stringify(report, null, 2));
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
