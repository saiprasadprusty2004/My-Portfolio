const { chromium } = require("playwright-core");
const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:3193";
const slowDevice = process.env.LOW_POWER === "1";
const runs = Number(process.env.RUNS || 3);
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (let i = 0; i < runs; i++) {
      const page = await browser.newPage({
        viewport: { width: 1366, height: 768 },
      });
      page.on("pageerror", console.error);
      page.on("console", (m) => {
        if (m.type() === "error") console.error(m.text().slice(0, 600));
      });
      await page.addInitScript(() => {
        window.samples = { glass: [], pull: [], book: [] };
        let previous = 0,
          last = "";
        const tick = (t) => {
          const phase = document.querySelector('.magic[data-phase="opening"]')
            ? "glass"
            : document.querySelector(".reader[open] .turnLeaf")
              ? "book"
              : window.pulling
                ? "pull"
                : "";
          if (phase && phase === last) window.samples[phase].push(t - previous);
          previous = t;
          last = phase;
          const a = document.querySelector(".primary");
          if (a && !window.usable) {
            const r = a.getBoundingClientRect();
            if (
              a.contains(
                document.elementFromPoint(
                  r.x + r.width / 2,
                  r.y + r.height / 2,
                ),
              )
            )
              window.usable = Math.round(t);
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      if (slowDevice) {
        const session = await page.context().newCDPSession(page);
        await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await session.send("Emulation.setHardwareConcurrencyOverride", {
          hardwareConcurrency: 2,
        });
      }
      await page.goto(url);
      await page.waitForSelector('.magic[data-phase="done"]', {
        timeout: 45000,
      });
      await page.waitForTimeout(450);
      const data = await page.evaluate(() => {
        const nav = performance.getEntriesByType("navigation")[0];
        const resources = performance.getEntriesByType("resource");
        const kb = (items) =>
          Math.round(items.reduce((s, r) => s + r.encodedBodySize, 0) / 1024);
        return {
          ttfb: Math.round(nav.responseStart),
          fcp: Math.round(
            performance.getEntriesByName("first-contentful-paint")[0]
              ?.startTime,
          ),
          usable: window.usable,
          jsKiB: kb(resources.filter((r) => r.name.includes(".js"))),
          resourceKiB: kb(resources),
          requests: resources.length,
        };
      });
      await page
        .locator("#Projects")
        .evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
      await page.waitForTimeout(1200);
      await page
        .locator(".book")
        .first()
        .evaluate((button) => {
          button.addEventListener(
            "pointerenter",
            () => {
              window.pulling = true;
              setTimeout(() => {
                window.pulling = false;
              }, 400);
            },
            { once: true },
          );
        });
      await page.locator(".book").first().hover();
      await page.waitForTimeout(520);
      await page.locator(".book").first().click();
      await page.waitForSelector(
        '.reader[open] .visual[data-ready="true"] canvas',
      );
      const samples = await page.evaluate(() => window.samples);
      // These are frame callback intervals. Compositor presentation and
      // hardware refresh still determine what a particular display shows.
      for (const [name, frames] of Object.entries(samples)) {
        if (!frames.length) {
          data[name] = { frames: 0, skipped: true };
          continue;
        }
        const slow = frames.flatMap((ms, index) =>
          ms > 34 ? [{ index, ms: Math.round(ms) }] : [],
        );
        frames.sort((a, b) => a - b);
        const at = (q) =>
          Math.round(frames[Math.floor(q * frames.length)] * 10) / 10;
        data[name] = {
          frames: frames.length,
          medianMs: at(0.5),
          p95Ms: at(0.95),
          over34ms: slow.length,
          slow,
        };
      }
      console.log(JSON.stringify(data));
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
