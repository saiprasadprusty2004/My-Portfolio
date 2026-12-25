// Pack the gilded relief and leather shadows into one material map.
// Gold keeps its original colour. Leather takes its dye from --binding.
// Usage: node artwork/binding.cjs [gilded-cover.png]
const sharp = require("sharp");
const path = require("node:path");
const source = process.argv[2] || path.join(__dirname, "gilding.png");
async function pack(src, name, width) {
  const { data, info } = await src
    .resize(width)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    const value = r * 0.32 + g * 0.58 + b * 0.1;
    const leaf = Math.min(1, Math.max(0, (value - 55) / 32));
    const grain = Math.min(0.97, Math.max(0.15, (value + 6) / 50));
    const coverage = 1 - grain * (1 - leaf);
    data[i] = Math.round((r * leaf) / coverage);
    data[i + 1] = Math.round((g * leaf) / coverage);
    data[i + 2] = Math.round((b * leaf) / coverage);
    data[i + 3] = Math.round((Math.round(coverage * 9) * 255) / 9);
  }
  await sharp(data, { raw: info })
    .webp({ quality: 82, alphaQuality: 55, effort: 6 })
    .toFile(path.join(__dirname, "../public/shelf", name + ".webp"));
}
(async () => {
  await pack(sharp(source), "binding", 672);
  await pack(
    sharp(source).extract({ left: 124, top: 915, width: 766, height: 270 }),
    "hide",
    460,
  );
})();
