const { chromium } = require("playwright-core");
(async () => {
  require("fs").mkdirSync("test-results", { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ deviceScaleFactor: 0.6 });
    page.on("pageerror", (e) => console.log("error", e.message.slice(0, 180)));
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 180));
    });
    for (const [width, height] of [
      [1440, 900],
      [820, 1100],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(process.env.PORTFOLIO_URL || "http://127.0.0.1:3193");
      await page.locator(".boot").waitFor({ state: "hidden", timeout: 30000 });
      await page.waitForTimeout(400);
      console.log(
        width,
        await page.evaluate(() => [
          document.body.scrollWidth,
          document.querySelector(".stage").getBoundingClientRect().width,
          document.querySelector(".hint").innerText,
          document.querySelectorAll("canvas").length,
        ]),
      );
      await page.screenshot({
        path: "test-results/" + width + ".jpg",
        quality: 75,
      });
      await page.keyboard.press("y");
      await page.waitForTimeout(300);
      console.log(await page.locator(".hint").innerText());
      if (width === 1440) {
        const dl = page.waitForEvent("download", { timeout: 8000 });
        await page.locator("[download]").click();
        console.log((await dl).suggestedFilename());
        await page.evaluate(() =>
          document
            .querySelector("#Projects")
            .scrollIntoView({ behavior: "instant" }),
        );
        await page.waitForTimeout(2000);
        await page.locator(".visual").scrollIntoViewIfNeeded();
        await page.locator(".sequence .lit").nth(3).waitFor();
        console.log(await page.locator(".sequence .lit").last().innerText());
        await page.screenshot({ path: "test-results/demo.jpg" });
      }
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.waitForSelector(".flat");
    await page.locator(".moreProjects").evaluate((button) => button.click());
    const scenes = new Set();
    const play = page.locator(".playDemo");
    for (let i = 0; i < 18; i++) {
      if (i) await page.getByRole("button", { name: "Next project" }).click();
      scenes.add(await page.locator(".visual").getAttribute("class"));
      for (let step = 0; step < 4; step++) {
        if (step) await play.click();
        await page.locator('.mini[data-step="' + step + '"]').waitFor();
      }
    }
    require("node:assert/strict").equal(scenes.size, 18);
    console.log("Gallery passed", scenes.size, "previews");
    console.log("fallback", await page.locator(".flat button").count());
  } finally {
    await browser.close();
  }
})();
