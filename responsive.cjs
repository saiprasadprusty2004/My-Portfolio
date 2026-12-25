// Production QA for a laptop and a touch phone. Run after npm run build and npm start.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const THREE = require("three");
const sharp = require("sharp");
const keyprints = require("./app/keyprints.json");
const { keyRows, skills, shortcuts } = require("./app/data.ts");

const root = process.env.PORTFOLIO_URL || "http://127.0.0.1:3193";
const output = "test-results";
fs.mkdirSync(output, { recursive: true });
const errors = [];
// A correct hit target can still show a slice of a neighbour's logo. Sample
// the actual screenshot in the plane of each key and compare its brightness
// with the expected symbol. Correlation ignores differences in the wood tone.
async function logoMatch(frame, project, skill) {
  const size = 40;
  const mask = await sharp(Buffer.from(keyprints[skill]))
    .resize(size, size)
    .extractChannel("alpha")
    .blur(0.85)
    .raw()
    .toBuffer();
  let n = 0,
    a = 0,
    b = 0,
    aa = 0,
    bb = 0,
    ab = 0;
  for (let v = 5; v < size - 5; v++) {
    for (let u = 5; u < size - 5; u++) {
      if (u < 10 && v < 10) continue; // Ignore the shortcut in the corner.
      const [x, y] = project(
        ((u + 0.5) / size - 0.5) * 0.82,
        ((v + 0.5) / size - 0.5) * 0.82,
      );
      const ink = mask[v * size + u];
      const light =
        frame.data[Math.floor(y) * frame.info.width + Math.floor(x)];
      n++;
      a += ink;
      b += light;
      aa += ink * ink;
      bb += light * light;
      ab += ink * light;
    }
  }
  // Dark caps have light ink, and vice versa.
  return (
    Math.abs(n * ab - a * b) / Math.sqrt((n * aa - a * a) * (n * bb - b * b))
  );
}

async function run(browser, width, height, dpr, phone, theme) {
  const id = width + "-" + theme;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    hasTouch: phone,
    isMobile: phone,
  });
  page.setDefaultTimeout(9000);
  page.on("pageerror", (e) => errors.push([id, e.message]));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push([id, m.text().slice(0, 250)]);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([id, r.status(), r.url()]);
  });
  const find = (s) => page.locator(s);
  async function checkResolution(selector) {
    const [pixelsX, pixelsY, cssX, cssY] = await find(selector).evaluate(
      (c) => [c.width, c.height, c.clientWidth, c.clientHeight],
    );
    const scale = Math.max(1.5, dpr);
    assert(
      cssX > 0 &&
        cssY > 0 &&
        pixelsX >= Math.floor(cssX * scale) - 1 &&
        pixelsY >= Math.floor(cssY * scale) - 1,
      `${id} ${selector} has ${pixelsX}×${pixelsY} for ${cssX}×${cssY} at ${scale}x`,
    );
  }
  const hit = async (l) => {
    const el = typeof l === "string" ? find(l) : l;
    return phone ? el.tap() : el.click();
  };
  const shot = async (n) =>
    page.screenshot({
      path: output + "/" + id + "-" + n + ".jpg",
      quality: 95,
      scale: "css",
    });
  async function nav(name) {
    if (await find(".menu").isVisible()) await hit(".menu");
    await hit('#site-nav a[href="#' + name + '"]');
    await page.waitForURL("**/#" + name);
    await page.waitForTimeout(270);
    const state = await page.evaluate((name) => {
      const r = document.getElementById(name).getBoundingClientRect();
      const t = document
        .querySelector("#" + name + " h2, #" + name + " h1")
        .getBoundingClientRect();
      return [
        r.top,
        r.bottom,
        t.top,
        t.bottom,
        document.querySelector("header").getBoundingClientRect().bottom,
        document.body.scrollWidth - innerWidth,
      ];
    }, name);
    if (state[3] < state[4] || state[2] >= height || state[5] > 0)
      errors.push([id, name, "heading or overflow", state]);
  }
  try {
    await page.addInitScript(
      (theme) => localStorage.setItem("sp:theme", theme),
      theme,
    );
    await page.goto(root);
    await page.waitForSelector(".ambientSky[data-ready]", { timeout: 28000 });
    await find(".keyGhost").waitFor({ state: "detached" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);
    const themeOf = async () =>
      (await find("html").getAttribute("data-theme")) || "dark";
    assert.equal(await themeOf(), theme);
    await shot("home");
    await checkResolution(".magic");
    await checkResolution(".board canvas");
    assert.equal(await find("#Skills .tags button").count(), 28);
    // Capture every logo before key presses change their height or lighting.
    const frame = await sharp(await page.screenshot())
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const r = await find(".board canvas").boundingBox();
    const span = Math.max(10.1, (7.88 * r.width) / r.height);
    const camera = new THREE.OrthographicCamera(
      -span / 2,
      span / 2,
      ((span / 2) * r.height) / r.width,
      ((-span / 2) * r.height) / r.width,
      0.1,
      50,
    );
    camera.position.set(-5.4, 9.65, 10.6);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const pose = new THREE.Euler(0.035, -0.075, 0.04);
    const centers = [];
    const matches = [];
    for (const [row, keys] of keyRows.entries()) {
      for (const [col, i] of keys.entries()) {
        function project(dx, dz) {
          const p = new THREE.Vector3(
            (col - 3) * 1.04468 + dx,
            1.325 * 0.62 - 0.42,
            (row - 1.5) * 1.04468 + dz,
          )
            .applyEuler(pose)
            .project(camera);
          return [
            r.x + (0.5 + p.x / 2) * r.width,
            r.y + (0.5 - p.y / 2) * r.height,
          ];
        }
        const [x, y] = project(0, 0);
        if (x <= 0 || x >= width || y < 67 || y >= height) {
          errors.push([id, "key offscreen", skills[i], x, y]);
          continue;
        }
        const match = await logoMatch(
          frame,
          (dx, dz) => project(dx, dz).map((v) => v * dpr),
          skills[i],
        );
        matches.push(match);
        if (!(match > 0.55))
          errors.push([id, "misaligned logo", skills[i], match]);
        if (phone) await page.touchscreen.tap(x, y);
        else await page.mouse.click(x, y);
        await page.waitForFunction(
          (i) =>
            document
              .querySelectorAll("#Skills button")
              [i]?.getAttribute("aria-pressed") === "true",
          i,
          { timeout: 1800 },
        );
        const label = await find(".hint").innerText();
        if (
          !label.includes(skills[i]) ||
          (await find(".hint kbd").textContent()) !== shortcuts[i]
        )
          errors.push([id, skills[i], label]);
        centers.push(i);
      }
    }
    console.log(
      id,
      centers.length,
      "key centres, minimum logo correlation",
      Math.min(...matches).toFixed(2),
    );
    await page.waitForTimeout(240);
    await find(".board canvas").screenshot({
      path: output + "/" + id + "-keys.png",
    });
    await nav("About");
    await page.waitForTimeout(370);
    await shot("about");
    await nav("Skills");
    await page.waitForTimeout(380);
    await page.keyboard.press("1");
    await page.waitForTimeout(130);
    if (!(await find("#Skills [aria-live]").textContent()).includes("Rust"))
      errors.push([
        id,
        "shortcut in Skills",
        await page.evaluate(() => scrollY),
      ]);
    await hit('#Skills [aria-keyshortcuts="3"]');
    assert(
      (await find("#Skills [aria-live]").textContent()).includes("Playwright"),
    );
    await shot("skills");
    await nav("Experience");
    await page.waitForTimeout(330);
    await shot("experience");
    await nav("Projects");
    await page.waitForTimeout(730);
    await shot("projects");
    assert.equal(await find(".book").count(), 21);
    if (phone) {
      // Interrupt the compositor midway through the first opening, then
      // verify its effects are gone before reopening the same volume.
      await hit(".book:first-of-type");
      await page.waitForFunction(() =>
        document
          .querySelector(".turnLeaf")
          ?.getAnimations({ subtree: true })
          .some(
            (a) =>
              a.effect.target.classList.contains("coverArt") &&
              a.currentTime >= 200 &&
              a.playState === "running",
          ),
      );
      await page.keyboard.press("Escape");
      await find(".reader[open]").waitFor({ state: "detached" });
      assert.equal(await find(".turnLeaf").count(), 0);
      assert.equal(
        await find(".book")
          .first()
          .evaluate((b) => b.getAnimations().length),
        0,
      );
    }
    await hit(".book:first-of-type");
    await find('.reader[open] .visual[data-ready="true"] canvas').waitFor({
      state: "attached",
      timeout: 16000,
    });
    await hit(".saveProject");
    await page.waitForTimeout(520);
    await shot("rivet");
    await checkResolution(".visual.rivet canvas");
    await hit(".reader .themeToggle");
    assert.notEqual(await themeOf(), theme);
    await hit(".reader .themeToggle");
    assert.equal(await themeOf(), theme);
    await hit(".backShelf");
    await find('.reader[data-phase="closing"] .turnLeaf .spine').waitFor({
      state: "attached",
    });
    if (phone) {
      assert(
        await find(".turnLeaf .spine").evaluate((spine) =>
          spine
            .getAnimations()
            .some((a) =>
              a.effect.getKeyframes().some((frame) => frame.transform),
            ),
        ),
      );
    }
    await find(".reader[open]").waitFor({ state: "detached" });
    assert.equal(
      await page.evaluate(() =>
        document.activeElement?.getAttribute("aria-label"),
      ),
      "Open Rivet",
    );
    await hit(".searchToggle");
    assert.equal(
      (await find(".matches button").first().textContent()).trim(),
      "Rivet",
    );
    await find(".finder input").fill("LLVM");
    await hit(".matches button");
    await find('.reader[open] .visual.llvm[data-ready="true"] canvas').waitFor({
      state: "attached",
    });
    await hit('.reader [aria-label="Previous project"]');
    await find('.reader .visual.practice[data-ready="true"]').waitFor({
      state: "attached",
    });
    await hit('.reader [aria-label="Previous project"]');
    await find('.reader .visual.rivet[data-ready="true"]').waitFor({
      state: "attached",
    });
    const names = await find(".book").evaluateAll((bs) =>
      bs.map((b) => b.getAttribute("aria-label").slice(5)),
    );
    for (let i = 0; i < names.length; i++) {
      if (i) await hit('.reader [aria-label="Next project"]');
      await page.waitForFunction(
        (title) =>
          document.querySelector("#bookTitle")?.textContent === title &&
          document.querySelector('.reader .visual[data-ready="true"] canvas'),
        names[i],
      );
      const info = await find(".reader").evaluate((reader) => {
        const view = reader.querySelector(".visual");
        const content = reader.querySelector(".showcase");
        const bad = Array.from(
          content.querySelectorAll("button,a,h3,.synopsis,.resultLine"),
        )
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return (
              box.width > 0 &&
              (box.right > innerWidth + 1 ||
                box.left < -1 ||
                el.scrollWidth > el.clientWidth + 2)
            );
          })
          .map((el) => el.innerText.slice(0, 32));
        return {
          href: reader.querySelector(".projectLinks a")?.getAttribute("href"),
          wide: reader.scrollWidth - reader.clientWidth,
          bad,
          scene: view.className,
        };
      });
      if (
        info.wide > 1 ||
        info.bad.length ||
        !info.href?.startsWith("https://github.com/saiprasadprusty2004/")
      )
        errors.push([id, i, info]);
      if (names[i] === "KeyDock") {
        assert.equal(
          info.href,
          "https://github.com/saiprasadprusty2004/keydock",
        );
        await checkResolution(".visual.keydock canvas");
        await hit(find(".sequence button").last());
        assert.match(
          await find(".resultLine").innerText(),
          /Laptop keys restored/,
        );
        await hit(find(".variants button").last());
        await hit(find(".sequence button").last());
        assert.match(
          await find(".resultLine").innerText(),
          /Both keyboards active/,
        );
      }
      if (i < 4) {
        await hit(find(".sequence button").nth(2));
        assert.equal(
          await find(".sequence button").nth(2).getAttribute("aria-pressed"),
          "true",
        );
      }
    }
    console.log(id, "opened", names.length, "projects");
    await hit(".backShelf");
    await find(".reader[open]").waitFor({ state: "detached" });
    const landing = await find(".book")
      .last()
      .evaluate((e) => ({
        visible:
          e.getBoundingClientRect().bottom <= innerHeight + 1 &&
          e.getBoundingClientRect().top >= 0,
        focused: document.activeElement === e,
        opacity: e.style.opacity,
      }));
    assert.deepEqual(landing, { visible: true, focused: true, opacity: "" });
    await nav("Education");
    await page.waitForTimeout(360);
    await shot("education");
    await find("#valorant").evaluate((e) =>
      e.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await page.waitForTimeout(1000);
    await shot("rank");
    assert((await find("#valorant").innerText()).includes("Diamond 1"));
    await nav("Contact");
    await page.waitForTimeout(670);
    await shot("contact");
    await page.screenshot({ path: output + "/" + id + "-contact.png" });
    const footer = await page.evaluate(() => {
      const c = document.querySelector("canvas.magic");
      const box = document.querySelector("#Contact").getBoundingClientRect();
      return [
        c.width,
        c.height,
        c.clientWidth,
        box.top,
        box.bottom,
        document
          .querySelector('#Contact a[href^="mailto:"]')
          .getAttribute("href"),
      ];
    });
    console.log(id, "contact", footer);
    assert(footer[0] >= footer[2]);
    if (phone) assert.equal(footer[0], width * dpr);
    assert(footer[5].includes("@"));
    await hit('#Contact a[href="#Home"]');
    await page.waitForURL("**/#Home");
    await hit("header .themeToggle");
    assert.notEqual(await themeOf(), theme);
    await hit("header .themeToggle");
    assert.equal(await themeOf(), theme);
    console.log(id, "complete", errors.filter((e) => e[0] === id).slice(0, 6));
  } catch (e) {
    errors.push([id, e.message.slice(0, 380)]);
    console.log(id, e.stack?.slice(0, 550));
    await shot("failure").catch(() => {});
  } finally {
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    for (const [width, height, dpr, phone] of [
      [1366, 768, 1, false],
      [390, 844, 3, true],
    ]) {
      if (process.env.WIDTH && String(width) !== process.env.WIDTH) continue;
      for (const theme of ["dark", "light"])
        await run(browser, width, height, dpr, phone, theme);
    }
  } finally {
    await browser.close();
  }
  fs.writeFileSync(
    output + "/responsive" + (process.env.WIDTH || "") + ".json",
    JSON.stringify(errors, null, 2),
  );
  if (errors.length) {
    console.log("Issues:", errors.length);
    process.exitCode = 1;
  }
})();
