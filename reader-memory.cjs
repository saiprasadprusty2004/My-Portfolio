// Exercise the same two books repeatedly to catch buffer growth that a
// single open misses. Count only allocations by the reader's own context.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const root = process.env.PORTFOLIO_URL || "http://127.0.0.1:3196";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype;
      const allocate = gl.createBuffer,
        release = gl.deleteBuffer;
      const buffers = new WeakSet();
      window.buffers = { created: 0, deleted: 0 };
      gl.createBuffer = function () {
        const buffer = allocate.call(this);
        if (buffer && this.canvas.closest(".world")) {
          buffers.add(buffer);
          window.buffers.created++;
        }
        return buffer;
      };
      gl.deleteBuffer = function (buffer) {
        if (buffer && buffers.delete(buffer)) window.buffers.deleted++;
        return release.call(this, buffer);
      };
    });
    const find = (s) => page.locator(s);
    const ready = (name) =>
      find(
        ".reader[open] .visual." + name + '[data-ready="true"] canvas',
      ).waitFor({ state: "attached" });
    await page.goto(root + "/#Projects");
    await page.waitForSelector(".ambientSky[data-ready]");
    await page.waitForTimeout(1300);
    await find(".book").first().tap();
    await ready("rivet");
    const samples = [];
    for (let i = 0; i < 5; i++) {
      for (const step of [1, 2]) {
        await find(".sequence button").nth(step).tap();
        await page.waitForTimeout(150);
      }
      await find('.reader [aria-label="Next project"]').tap();
      await ready("practice");
      await page.waitForTimeout(150);
      await find('.reader [aria-label="Previous project"]').tap();
      await ready("rivet");
      await page.waitForTimeout(220);
      samples.push(
        await page.evaluate(
          () => window.buffers.created - window.buffers.deleted,
        ),
      );
    }
    await find(".backShelf").tap();
    await find(".reader[open]").waitFor({ state: "detached" });
    // Fiber schedules geometry disposal for the next idle period.
    await page.waitForTimeout(700);
    const { created, deleted } = await page.evaluate(() => window.buffers);
    console.log({ samples, created, deleted, remaining: created - deleted });
    assert.deepEqual(errors, []);
    assert(created > 0);
    assert.equal(created, deleted, "Unreleased project buffers after closing");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
