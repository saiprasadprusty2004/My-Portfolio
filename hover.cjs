// Measure browser frame callbacks and time until the first Three.js transform
// as a pointer sweeps over all bindings. Input-to-display time also depends on the GPU.
const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => {
      console.error(e);
      errors.push(e.message);
    });
    page.on("console", (m) => {
      if (m.type() === "error") {
        console.error(m.text().slice(0, 800));
        errors.push(m.text());
      }
    });

    if (process.env.LOW_POWER === "1") {
      const session = await page.context().newCDPSession(page);
      await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await session.send("Emulation.setHardwareConcurrencyOverride", {
        hardwareConcurrency: 2,
      });
    }
    await page.goto(
      (process.env.PORTFOLIO_URL || "http://127.0.0.1:3193") + "/#Projects",
    );
    await page.waitForSelector(".ambientSky[data-ready]");
    await page.waitForSelector('.library[data-near="true"]');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1600);
    const locations = await page.locator(".book").evaluateAll((items) =>
      items.map((i) => {
        const r = i.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2];
      }),
    );
    for (const mode of ["dark", "light"]) {
      if (mode === "light") {
        await page.locator("header .themeToggle").click();
        await page.waitForTimeout(700);
      }
      await page.evaluate(() => {
        const trial = (window.trial = { frames: [], times: [], active: false });
        document.querySelectorAll(".book").forEach((b) => {
          b.onpointerenter = () => {
            const start = performance.now();
            const first = () => {
              const el = b.querySelector(".binding");
              const m = new DOMMatrixReadOnly(el.style.transform);
              if (Math.abs(m.m13) > 0.006) {
                trial.times.push(performance.now() - start);
                return;
              }
              if (performance.now() - start < 440) requestAnimationFrame(first);
            };
            requestAnimationFrame(first);
          };
        });
        let prev = 0;
        requestAnimationFrame(function step(t) {
          if (trial.active && prev) trial.frames.push(t - prev);
          prev = t;
          if (window.trial === trial) requestAnimationFrame(step);
        });
      });
      await page.evaluate(() => (window.trial.active = true));
      for (const [x, y] of locations) {
        await page.mouse.move(x, y);
        await page.waitForTimeout(128);
      }
      await page.waitForTimeout(345);
      await page.evaluate(() => (window.trial.active = false));
      const results = await page.evaluate(() => {
        const report = (a) => {
          a.sort((x, y) => x - y);
          return {
            n: a.length,
            median: Math.round(a[Math.floor(0.5 * a.length)] * 10) / 10,
            p95: Math.round(a[Math.ceil(0.95 * a.length) - 1] * 10) / 10,
            over34: a.filter((x) => x > 34).length,
            worst: Math.round(a.at(-1)),
          };
        };
        return {
          frame: report(window.trial.frames),
          response: report(window.trial.times),
        };
      });
      console.log(mode, results);
      assert.equal(results.response.n, locations.length);
      await page.mouse.move(6, 8);
      await page.waitForTimeout(490);
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
