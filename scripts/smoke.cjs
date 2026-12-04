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
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    context.setDefaultNavigationTimeout(120000);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await fs.mkdir("test-results", { recursive: true });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.fonts.status === "loaded");
    await page.waitForSelector(".pin-spacer .cinematic-hero");
    await page.waitForTimeout(1000);
    assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
    assert.equal(
      await page.locator(".navigation").getAttribute("aria-hidden"),
      "false",
    );
    assert.equal(
      await page
        .locator(".hero-media")
        .evaluate((el) => Number(getComputedStyle(el).opacity)),
      1,
    );
    await page.screenshot({ path: "test-results/home-desktop.png" });
    await page.mouse.wheel(0, 850);
    await page.waitForFunction(() => {
      const v = document.querySelector(".hero-media video");
      return v && v.readyState >= 2 && v.currentTime > 0 && v.paused && !v.loop;
    });
    await page.screenshot({ path: "test-results/hero-reveal.png" });
    await page.mouse.wheel(0, 3000);
    await page.waitForFunction(
      () =>
        document.querySelector(".navigation").getAttribute("aria-hidden") ===
        "false",
    );
    await page.goto(`${base}/shop?brand=Lenovo&ram=16`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector(".catalog-toolbar");
    assert.equal(await page.locator(".product-card").count(), 3);
    await page.getByLabel("مرتب‌سازی محصولات").selectOption("price-asc");
    await page.waitForTimeout(700);
    assert.match(
      await page.locator(".product-card h3").first().textContent(),
      /ThinkPad T14/,
    );
    await page.screenshot({ path: "test-results/catalog-desktop.png" });
    await page.goto(`${base}/shop?q=unfindable`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector(".catalog-toolbar");
    assert.equal(await page.locator(".product-card").count(), 0);
    await page.goto(`${base}/products/thinkpad-t14`, {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByRole("button", { name: "افزودن به سبد خرید", exact: true })
      .click();
    await page.goto(`${base}/cart`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".cart-item");
    assert.equal(await page.locator(".cart-item").count(), 1);
    await page
      .getByRole("button", { name: "افزایش تعداد ThinkPad T14" })
      .click();
    assert.equal(await page.locator(".quantity span").textContent(), "۲");
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector(".cart-item");
    assert.equal(await page.locator(".quantity span").textContent(), "۲");
    await page.goto(`${base}/checkout`, { waitUntil: "domcontentloaded" });
    await page.getByLabel("نام و نام خانوادگی").fill("کاربر آزمایشی");
    await page.getByLabel("شماره تماس", { exact: true }).fill("0700000000");
    await page.getByLabel("شهر / ولایت").fill("کابل");
    await page.getByLabel("نشانی تحویل").fill("نشانی آزمایشی");
    await page.locator('input[value="hesabpay"]').check();
    await page
      .getByRole("button", { name: "ثبت سفارش آزمایشی", exact: true })
      .click();
    await page.waitForSelector(".success-state");
    const order = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("mansoortech-demo-order")),
    );
    assert.equal(order.total, 49000);
    assert.equal(order.method, "hesabpay");
    assert.equal(order.demo, true);
    assert.ok(!("phone" in order) && !("address" in order));
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("mansoortech-cart")).length,
      ),
      0,
    );
    await page.goto(`${base}/shop`, { waitUntil: "domcontentloaded" });
    await page
      .getByRole("button", { name: "جستجوی محصولات", exact: true })
      .click();
    await page.getByLabel("نام یا مشخصات محصول").fill("MacBook");
    assert.equal(await page.locator(".search-results>a").count(), 1);
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    assert.equal(await page.getByRole("dialog").count(), 0);
    for (const route of [
      "/about",
      "/contact",
      "/support",
      "/brands",
      "/offers",
      "/custom-build",
    ]) {
      const response = await page.goto(base + route, {
        waitUntil: "domcontentloaded",
      });
      assert.equal(response.status(), 200, route);
      assert.equal(await page.locator("main h1").count(), 1, route);
    }
    const mobile = await context.newPage();
    await mobile.setViewportSize({ width: 390, height: 844 });
    await mobile.goto(base, { waitUntil: "domcontentloaded" });
    await mobile.waitForTimeout(1200);
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Mobile home horizontal overflow",
    );
    await mobile.screenshot({ path: "test-results/home-mobile.png" });
    await mobile.goto(`${base}/shop`, { waitUntil: "domcontentloaded" });
    await mobile.getByRole("button", { name: "فیلترها", exact: true }).click();
    assert.ok(await mobile.locator(".catalog-filters").isVisible());
    await mobile.getByLabel("برند", { exact: true }).selectOption("HP");
    await mobile.waitForTimeout(500);
    assert.equal(await mobile.locator(".product-card").count(), 1);
    await mobile.getByRole("button", { name: "فیلترها", exact: true }).click();
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Mobile catalog horizontal overflow",
    );
    await mobile.screenshot({
      path: "test-results/catalog-mobile.png",
      fullPage: true,
    });
    await mobile.goto(`${base}/products/macbook-air-m1`, {
      waitUntil: "domcontentloaded",
    });
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Mobile product horizontal overflow",
    );
    await mobile.screenshot({
      path: "test-results/product-mobile.png",
      fullPage: true,
    });
    await mobile
      .getByRole("button", { name: "باز کردن منو", exact: true })
      .click();
    assert.ok(await mobile.getByRole("dialog").isVisible());
    await mobile.keyboard.press("Escape");
    const reduced = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const reducedPage = await reduced.newPage();
    await reducedPage.goto(base, { waitUntil: "domcontentloaded" });
    assert.equal(
      await reducedPage
        .locator(".hero-media")
        .evaluate((el) => Number(getComputedStyle(el).opacity)),
      1,
    );
    assert.ok(
      await reducedPage.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Reduced-motion overflow",
    );
    if (await reducedPage.locator(".hero-media video").count()) {
      assert.equal(
        await reducedPage.locator(".hero-media video").getAttribute("src"),
        null,
        "Reduced-motion mode should not load the video",
      );
    }
    assert.deepEqual(errors, [], "Browser runtime errors");
    console.log(
      "PASS: desktop hero/navigation, filters/sorting/empty state, product, persistent cart, checkout, search, 6 supporting routes, mobile layouts/menu/filters, reduced motion.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
