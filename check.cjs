const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
(async () => {
  require("fs").mkdirSync("test-results", { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const errors = [];
    const page = await browser.newPage({ deviceScaleFactor: 0.6 });
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 250)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 480));
    });
    for (const [width, height] of [
      [1440, 900],
      [820, 1100],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(process.env.PORTFOLIO_URL || "http://127.0.0.1:3193");
      await page.locator(".boot").waitFor({ state: "hidden", timeout: 30000 });
      await page.locator('.magic[data-phase="done"]').waitFor();
      await page.locator(".keyGhost").waitFor({ state: "detached" });
      await page.waitForTimeout(800);
      assert.equal(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
        true,
      );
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
      if (width === 390) {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
        await page.locator(".book").nth(6).click();
        const canvas = page.locator('.visual.cube[data-ready="true"] canvas');
        await canvas.waitFor();
        const box = await canvas.boundingBox();
        const x = Math.round(box.x + box.width * 0.8);
        const y = Math.round(box.y + box.height / 2);
        for (let dx = 0; dx <= 160; dx += 20) {
          await cdp.send("Input.dispatchTouchEvent", {
            type: dx ? "touchMove" : "touchStart",
            touchPoints: [{ x: x - dx, y }],
          });
        }
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await page.locator('.visual.sentiment[data-ready="true"]').waitFor();
        await page.keyboard.press("Escape");
        await cdp.send("Emulation.setTouchEmulationEnabled", {
          enabled: false,
        });
        await cdp.detach();
        console.log("Canvas swipe passed");
      }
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

        const books = page.locator(".book");
        assert.equal(await books.count(), 18);
        await books.first().hover();
        // A cold open must finish the cover before starting WebGL or
        // counting down the first demo step.
        await page.evaluate(() => {
          window.turns = [];
          document.addEventListener("animationend", (event) => {
            if (event.animationName === "flipCover")
              window.turns.push({
                canvas: !!document.querySelector(".reader .visual canvas"),
                steps: document.querySelectorAll(".reader .sequence .lit")
                  .length,
              });
          });
        });
        await books.first().click();
        await page
          .locator('.reader[open] .visual[data-ready="true"] canvas')
          .waitFor();
        assert.deepEqual(await page.evaluate(() => window.turns), [
          { canvas: false, steps: 1 },
        ]);
        await page.locator(".visual").scrollIntoViewIfNeeded();
        await page.locator(".sequence .lit").nth(3).waitFor();
        console.log(await page.locator(".sequence .lit").last().innerText());
        await page.screenshot({ path: "test-results/demo.jpg" });
        await page.locator(".saveProject").click();
        await page.locator(".backShelf").click();
        await page.locator(".searchToggle").click();
        await page.locator(".matches button").first().waitFor();
        await page.locator(".finder input").fill("algorithms");
        await page.keyboard.press("Enter");
        await page
          .getByRole("heading", { name: "Algorithms notebook" })
          .waitFor();
        await page.keyboard.press("Escape");
        await page.locator(".reader").waitFor({ state: "hidden" });
        await books.first().focus();
        await page.keyboard.press("Enter");
        const demos = new Set();
        for (let j = 0; j < 18; j++) {
          if (j) await page.keyboard.press("ArrowRight");
          await page
            .locator('.reader .visual[data-ready="true"] canvas')
            .waitFor();
          await page.locator(".variants button").nth(1).focus();
          await page.keyboard.press("Enter");
          assert.equal(
            await page
              .locator(".variants button")
              .nth(1)
              .getAttribute("aria-pressed"),
            "true",
          );
          assert.ok(
            (await page.locator("#instructions").innerText()).length > 15,
          );
          await page.locator(".sequence button").last().click();
          demos.add(await page.locator("#bookTitle").innerText());
        }
        assert.equal(demos.size, 18);
        await page.keyboard.press("Escape");
      }
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.waitForSelector(".flat");
    assert.equal(await page.locator(".magic").count(), 0);
    await page.locator(".book").first().click();
    assert.equal(await page.locator(".turnLeaf").count(), 0);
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
    assert.equal(scenes.size, 18);
    assert.deepEqual(errors, []);
    console.log("Gallery passed", scenes.size, "previews");
    console.log("fallback", await page.locator(".flat button").count());
  } finally {
    await browser.close();
  }
})();
