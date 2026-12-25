// Bake the procedural textures once so scrolling and opening a cover never
// rerasterize SVG turbulence or depend on the browser's filter implementation.
const { chromium } = require("playwright-core");
const sharp = require("sharp");
const fs = require("node:fs");
const path = require("node:path");

async function render() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    const textures = ["walnut", "cloth", "paper"];
    for (const name of textures) {
      if (process.argv.length > 2 && !process.argv.slice(2).includes(name))
        continue;
      const svg = fs.readFileSync(path.join(__dirname, name + ".svg"), "utf8");
      await page.setContent(
        "<style>body{margin:0}svg{display:block}</style>" + svg,
      );
      const texture = await page
        .locator("svg")
        .screenshot({ omitBackground: true });
      await sharp(texture)
        .webp({
          quality: name === "paper" ? 82 : 96,
          alphaQuality: 98,
        })
        .toFile(path.join(__dirname, "../public/shelf", name + ".webp"));
    }
  } finally {
    await browser.close();
  }
}
render();
