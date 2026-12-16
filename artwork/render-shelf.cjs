// Run node artwork/render-shelf.cjs when changing the shelf lighting.
// The background artwork contains no buttons, text or project-specific colors.
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const sharp = require("sharp");
const path = require("node:path");

async function render() {
  const css = fs.readFileSync(path.join(__dirname, "shelf.css"), "utf8");
  const dir = path.join(__dirname, "../public/shelf");
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu"],
  });
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1.5 });
    for (const [name, width, height, depth, ledge, headroom] of [
      ["bay", 1120, 435, 26, 37, 72],
      ["tablet", 780, 393, 20, 37, 62],
      ["compact", 380, 326, 12, 26, 45],
      ["glass", 64, 330, 0, 0, 0],
    ]) {
      await page.setViewportSize({ width, height });
      await page.setContent(`<!doctype html><style>${css}
        :root {--headroom:${headroom}px;--depth:${depth}px;--ledge:${ledge}px}
        .bayLight {height:${width < 500 ? 2 : 3}px}
      </style>${name === "glass" ? '<div class="spine"></div>' : '<div class="bay"><span class="canopy"></span><span class="bayLight"></span><span class="plank"></span></div>'}`);
      const texture = await page.screenshot({ omitBackground: true });
      await sharp(texture)
        .webp({ quality: 93, alphaQuality: 98 })
        .toFile(path.join(dir, name + ".webp"));
    }
  } finally {
    await browser.close();
  }
}
render();
