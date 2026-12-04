const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const base = process.env.TEST_URL || "http://localhost:3001";
(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.TEST_BROWSER_PATH || undefined,
  });
  try {
    await fs.mkdir("test-results", { recursive: true });
    for (const [name, viewport] of [
      ["desktop", { width: 1440, height: 1000 }],
      ["mobile", { width: 390, height: 844 }],
    ]) {
      const context = await browser.newContext({ viewport });
      context.setDefaultTimeout(30000);
      context.setDefaultNavigationTimeout(120000);
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(base, { waitUntil: "domcontentloaded" });
      await page.waitForSelector(".pin-spacer .cinematic-hero");
      await page.waitForFunction(
        () => document.querySelector(".hero-media video")?.readyState >= 2,
      );
      const video = page.locator(".hero-media video");
      console.log("Loaded", name);
      const initial = await video.evaluate((v) => {
        const box = v.getBoundingClientRect();
        return {
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          paused: v.paused,
          loop: v.loop,
          autoplay: v.autoplay,
          time: v.currentTime,
          duration: v.duration,
        };
      });
      assert.ok(Math.abs(initial.x) < 1 && Math.abs(initial.y) < 1);
      assert.equal(initial.width, viewport.width);
      assert.equal(initial.height, viewport.height);
      assert.equal(initial.loop, false);
      assert.equal(initial.autoplay, false);
      assert.equal(initial.paused, true);
      assert.ok(initial.time < 0.05);
      await page.waitForTimeout(700);
      assert.ok(
        (await video.evaluate((v) => v.currentTime)) < 0.05,
        "No automatic playback at page load",
      );
      await page.screenshot({
        path: `test-results/hero-fullscreen-${name}.png`,
      });
      const settle = async () => {
        await page.waitForFunction(() => {
          const v = document.querySelector(".hero-media video");
          const frame = v.duration - 1 / 30;
          const target =
            Math.min(
              1,
              Math.max(0, window.scrollY / (window.innerHeight * 3 * 0.82)),
            ) * frame;
          return (
            v.paused && !v.seeking && Math.abs(v.currentTime - target) < 0.055
          );
        });
      };
      await page.mouse.wheel(0, viewport.height * 0.75);
      await page.waitForTimeout(1100);
      await settle();
      console.log("First scroll", name);
      const first = await video.evaluate((v) => v.currentTime);
      assert.ok(first > 0.5 && first < 1.2);
      await page.screenshot({ path: `test-results/hero-video-${name}.png` });
      await page.mouse.wheel(0, viewport.height * 0.75);
      await page.waitForTimeout(1100);
      await settle();
      console.log("Second scroll", name);
      const second = await video.evaluate((v) => v.currentTime);
      assert.ok(second > first + 0.3);
      await page.mouse.wheel(0, -viewport.height * 0.5);
      await page.waitForTimeout(1100);
      await settle();
      assert.ok(
        (await video.evaluate((v) => v.currentTime)) < second - 0.2,
        "Reverse scroll reverses the video",
      );
      console.log("Reverse scroll", name);
      const idle = await video.evaluate((v) => v.currentTime);
      await page.waitForTimeout(700);
      assert.ok(
        Math.abs((await video.evaluate((v) => v.currentTime)) - idle) < 0.02,
        "Video stays on its frame when scrolling stops",
      );
      await page.mouse.wheel(0, viewport.height * 2.2);
      await page.waitForTimeout(1100);
      await settle();
      console.log("End scroll", name);
      const end = await video.evaluate((v) => v.currentTime);
      assert.ok(end > initial.duration - 0.1);
      await page.waitForTimeout(700);
      assert.ok(
        (await video.evaluate((v) => v.currentTime)) > initial.duration - 0.1,
        "End frame does not loop",
      );
      await page.mouse.wheel(0, -viewport.height * 6);
      await page.waitForTimeout(1300);
      await settle();
      assert.ok((await video.evaluate((v) => v.currentTime)) < 0.05);
      await page.goto(base + "/shop", { waitUntil: "domcontentloaded" });
      await page.waitForSelector(".product-card");
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector("main").parentElement)
              .opacity,
          ) > 0.99,
      );
      await page.waitForFunction(
        () =>
          document.querySelector(".product-card .image-card-cover img")
            ?.naturalWidth > 0,
      );
      await page.screenshot({ path: `test-results/cards-${name}.png` });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "No horizontal overflow",
      );
      await page.locator(".product-card").first().getByRole("button").click();
      await page.waitForFunction(
        () =>
          JSON.parse(localStorage.getItem("mansoortech-cart") || "[]").length >
          0,
      );
      await page.goto(base + "/brands", { waitUntil: "domcontentloaded" });
      await page.waitForSelector(".brand-feature");
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector("main").parentElement)
              .opacity,
          ) > 0.99,
      );
      assert.deepEqual(
        (await page.locator(".brand-feature h2").allTextContents()).sort(),
        ["Apple", "Dell", "Generic", "HP", "Lenovo"],
        "All five active seeded brands are visible",
      );
      await page.waitForFunction(
        () =>
          document.querySelector(".brand-feature .image-card-cover img")
            ?.naturalWidth > 0,
      );
      await page.screenshot({ path: `test-results/brands-${name}.png` });
      assert.deepEqual(errors, []);
      console.log(
        `PASS ${name}: fullscreen initial, scroll forward/reverse, idle paused, final frame held, cover cards, add to cart, brands, no overflow or runtime errors.`,
      );
      await context.close();
    }
    const reduced = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const page = await reduced.newPage();
    page.setDefaultTimeout(120000);
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () =>
        Number(
          getComputedStyle(document.querySelector(".hero-media")).opacity,
        ) === 1,
    );
    assert.equal(
      await page.locator(".hero-media video").getAttribute("src"),
      null,
    );
    console.log(
      "PASS reduced motion: fullscreen static poster, no video download.",
    );
    await reduced.close();
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
