const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const projectCount = 21;
(async () => {
  require("fs").mkdirSync("test-results", { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const errors = [];
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    // Observe from before hydration. The initial cover may only disappear
    // once the WebGL pane has taken its place on top of the homepage.
    await page.addInitScript(() => {
      window.intro = { covered: false, opening: false, exposed: false };
      requestAnimationFrame(function observe() {
        const pane = document.querySelector(".magic");
        if (pane?.dataset.phase === "done") return;
        if (document.querySelector("#Home")) {
          const cover = getComputedStyle(document.body, "::before");
          if (cover.position === "fixed" && cover.zIndex === "102") {
            window.intro.covered = true;
          } else if (
            pane?.dataset.phase === "opening" &&
            getComputedStyle(pane).zIndex === "101"
          ) {
            window.intro.opening = true;
          } else if (!window.intro.opening) {
            window.intro.exposed = true;
          }
        }
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          requestAnimationFrame(observe);
      });
    });
    page.on("pageerror", (e) => {
      console.error(e);
      errors.push(e.message.slice(0, 250));
    });
    page.on("console", (m) => {
      if (m.type() === "error") {
        console.error(m.text().slice(0, 500));
        errors.push(m.text().slice(0, 480));
      }
    });
    for (const [width, height] of [
      [1440, 900],
      [820, 1100],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(process.env.PORTFOLIO_URL || "http://127.0.0.1:3193");
      await page.evaluate(() => document.fonts.ready);
      assert.deepEqual(
        await page
          .locator(".spine strong")
          .evaluateAll((nodes) =>
            nodes
              .filter((n) => n.scrollHeight > n.clientHeight + 1)
              .map((n) => n.textContent),
          ),
        [],
      );
      await page.locator('.magic[data-phase="done"]').waitFor();
      assert.deepEqual(await page.evaluate(() => window.intro), {
        covered: true,
        opening: true,
        exposed: false,
      });
      await page.locator(".keyGhost").waitFor({ state: "detached" });
      await page.waitForSelector(".ambientSky[data-ready]");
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
      if (width === 1440) {
        assert.equal(await page.locator("#Skills .tags button").count(), 28);
        for (const [i, name] of [
          "Rust",
          "llama.cpp",
          "Playwright",
          "LLVM",
        ].entries()) {
          await page.keyboard.press(String(i + 1));
          const selected = page.locator(
            '#Skills .tags button[aria-pressed="true"]',
          );
          await selected
            .filter({ hasText: name })
            .waitFor({ state: "attached" });
          assert.equal(
            await selected.getAttribute("aria-keyshortcuts"),
            String(i + 1),
          );
          assert((await page.locator(".hint").innerText()).includes(name));
        }
      }
      if (width === 390) {
        await page.locator(".library").screenshot({
          path: "test-results/mobile.png",
          style: "header{visibility:hidden}",
        });
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
        await page
          .getByRole("button", { name: /Open Rubik.*Cube solver/ })
          .click();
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
        assert.equal(await books.count(), projectCount);
        await page.screenshot({ path: "test-results/projects.png" });
        await page
          .getByRole("button", { name: "Switch to light mode" })
          .click();
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          "light",
        );
        await books.first().hover();
        await page.waitForFunction(() => {
          const cover = document.querySelector(".book[data-moving] .jacket");
          if (!cover) return false;
          const rect = cover.getBoundingClientRect();
          return rect.width > 120 && rect.left >= 0 && rect.right <= innerWidth;
        });
        assert.equal(
          await books.first().locator(".jacket strong").innerText(),
          "Rivet",
        );
        await page.waitForTimeout(350);
        // A smaller GPU can have a pre-rendered, idle canvas. The first
        // step and the visible scene still wait until the cover lands.
        await page
          .locator(".library")
          .screenshot({ path: "test-results/shelf.png" });
        await books.first().click();
        await page.locator(".turnLeaf .leafPaper").first().waitFor();
        await page.waitForFunction(() => {
          const face = document.querySelector(
            ".turnLeaf > :not(.waitingCover) .coverArt",
          );
          return (
            face?.getBoundingClientRect().width > 120 &&
            face.querySelector("strong").textContent === "Rivet" &&
            face.querySelector(".seal svg").getBoundingClientRect().width > 8
          );
        });
        const visual = page.locator(".reader .visual");
        assert.equal(await visual.getAttribute("data-visible"), "false");
        assert.equal(await visual.getAttribute("data-ready"), "false");
        assert.equal(await page.locator(".reader .sequence .lit").count(), 1);
        await page
          .locator('.reader[open] .visual[data-ready="true"] canvas')
          .waitFor();
        assert.equal(await page.locator(".turnLeaf").count(), 0);
        assert.equal(
          await page.getByText("Visit website").getAttribute("href"),
          "https://rivet-desktop.vercel.app/",
        );
        assert.equal(
          await page.getByText("View on GitHub").getAttribute("href"),
          "https://github.com/saiprasadprusty2004/Rivet",
        );
        await page.locator(".visual").scrollIntoViewIfNeeded();
        await page
          .getByRole("dialog")
          .getByRole("button", { name: "Switch to dark mode" })
          .click();
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          "dark",
        );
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
        for (let j = 0; j < projectCount; j++) {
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
          if (j < 4) {
            const repo = [
              "Rivet",
              "PracticeLoop",
              "LLVM-Compiler-Optimizer",
              "keydock",
            ][j];
            assert.equal(
              await page.getByText("View on GitHub").getAttribute("href"),
              "https://github.com/saiprasadprusty2004/" + repo,
            );
            await page.waitForTimeout(700);
            await page.screenshot({ path: "test-results/" + repo + ".jpg" });
          }
          if (process.env.CAPTURE_SCENES) {
            await page
              .locator(".sequence button")
              .nth(
                j === 2 || j === 1 || j === 3 || j === 12 || j === 14 ? 2 : 1,
              )
              .click();
            await page.waitForTimeout(j === 0 ? 1460 : 820);
            await page.mouse.move(2, 25);
            await page.locator(".demoPanel").screenshot({
              path: "test-results/scene-" + j + ".jpg",
              quality: 91,
            });
          }
          demos.add(await page.locator("#bookTitle").innerText());
        }
        assert.equal(demos.size, projectCount);
        assert(demos.has("KeyDock"));
        assert(demos.has("HowerFlow"));
        assert(![...demos].some((name) => name.includes("Spring")));
        await page.keyboard.press("Escape");
      }
    }
    await page.locator("header .themeToggle").click();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.waitForSelector(".flat");
    assert.equal(await page.locator(".flat button").count(), 28);
    assert.equal(await page.locator(".ambientSky").count(), 0);
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    assert.equal(await page.locator(".magic").count(), 0);
    assert.equal(await page.locator("html[data-pane]").count(), 0);
    await page.locator(".book").first().click();
    assert.equal(await page.locator(".turnLeaf").count(), 0);
    const scenes = new Set();
    const play = page.locator(".playDemo");
    for (let i = 0; i < projectCount; i++) {
      if (i) await page.getByRole("button", { name: "Next project" }).click();
      scenes.add(await page.locator(".visual").getAttribute("class"));
      for (let step = 0; step < 4; step++) {
        if (step) await play.click();
        await page.locator('.mini[data-step="' + step + '"]').waitFor();
      }
    }
    assert.equal(scenes.size, projectCount);
    await page.locator(".backShelf").click();
    await page.locator(".reader[open]").waitFor({ state: "detached" });
    assert.equal(await page.locator(".turnLeaf").count(), 0);
    assert(
      await page
        .locator(".book")
        .last()
        .evaluate((e) => document.activeElement === e),
    );
    assert.deepEqual(errors, []);
    console.log("Gallery passed", scenes.size, "previews");
    console.log("fallback", await page.locator(".flat button").count());
  } finally {
    await browser.close();
  }
})();
