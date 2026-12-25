const { chromium } = require("playwright-core");
const root = process.env.PORTFOLIO_URL || "http://127.0.0.1:3196";
const runs = Number(process.env.RUNS || 1);
const phone = process.env.PROFILE !== "laptop";
const cores = Number(process.env.CORES || 2);
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (let run = 0; run < runs; run++) {
      const page = await b.newPage({
        viewport: phone
          ? { width: 390, height: 844 }
          : { width: 1366, height: 768 },
        deviceScaleFactor: phone ? 3 : 1,
        hasTouch: phone,
        isMobile: phone,
      });
      page.on("pageerror", (e) => console.error(e));
      const c = await page.context().newCDPSession(page);
      await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await c.send("Emulation.setHardwareConcurrencyOverride", {
        hardwareConcurrency: cores,
      });
      await page.addInitScript(() => {
        const arr = (window.traces = {});
        let last = 0,
          prev = "",
          phase = "";
        window.begin = (p) => {
          phase = p;
        };
        new PerformanceObserver((l) =>
          l.getEntries().forEach((e) => {
            (window.tasks ??= []).push([e.startTime | 0, e.duration | 0]);
          }),
        ).observe({ type: "longtask", buffered: true });
        function frame(t) {
          const p =
            phase ||
            (document.querySelector('.magic[data-phase="opening"]')
              ? "glass"
              : "");
          if (p && p === prev) (arr[p] ??= []).push(t - last);
          prev = p;
          last = t;
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      await page.goto(root);
      await page.waitForSelector(".ambientSky[data-ready]", { timeout: 45000 });
      const start = await page.evaluate(() => ({
        ready: performance.now() | 0,
        dpr: devicePixelRatio,
        cores: navigator.hardwareConcurrency,
      }));
      const begin = (phase) => page.evaluate((p) => window.begin(p), phase);
      const rest = async (phase, duration = 1600) => {
        await begin(phase);
        await page.waitForTimeout(duration);
        await begin("");
      };
      const move = async (id, phase, ms = 1800) =>
        page.evaluate(
          async ({ id, phase, ms }) => {
            const top = document.querySelector(id).getBoundingClientRect().top,
              y = scrollY;
            window.begin(phase);
            await new Promise((resolve) => {
              const start = performance.now();
              function next(t) {
                const p = Math.min(1, Math.max(0, (t - start) / ms));
                scrollTo({ top: y + p * top, behavior: "instant" });
                if (p < 1) requestAnimationFrame(next);
                else resolve();
              }
              requestAnimationFrame(next);
            });
            window.begin("");
          },
          { id, phase, ms },
        );
      await rest("home");
      await move("#Skills", "scrollKeys");
      await move("#Projects", "scrollShelf");
      await rest("shelf");
      await begin("open");
      await page
        .locator(".book")
        .first()
        .evaluate((e) => e.click());
      await page.waitForSelector(
        '.reader[open] .visual[data-ready="true"] canvas',
        { state: "attached", timeout: 20000 },
      );
      const ready = await page.evaluate(() => performance.now() | 0);
      await rest("demo", 2200);
      await begin("close");
      await page.locator(".backShelf").evaluate((e) => e.click());
      await page.locator(".reader[open]").waitFor({ state: "detached" });
      await begin("");
      await move("#Contact", "scrollRank", 2200);
      await rest("contact");
      const result = await page.evaluate(() => ({
        samples: window.traces,
        tasks: window.tasks,
        canvases: Array.from(document.querySelectorAll("canvas"), (el) => [
          el.className,
          el.width,
          el.height,
        ]),
      }));
      const summary = {};
      for (const [name, frames] of Object.entries(result.samples)) {
        frames.sort((a, b) => a - b);
        const sum = frames.reduce((a, b) => a + b, 0);
        summary[name] = {
          fps: Math.round((frames.length * 1000) / sum),
          p95ms: Math.round(frames[Math.floor(0.95 * frames.length)]),
          slow: frames.filter((x) => x > 34).length,
          max: Math.round(frames.at(-1)),
        };
      }
      console.log(
        JSON.stringify({
          start,
          ready,
          summary,
          canvases: result.canvases,
          long: result.tasks?.filter(([, ms]) => ms >= 80),
        }),
      );
      await page.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
