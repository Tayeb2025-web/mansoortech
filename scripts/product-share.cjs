const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const base = process.env.TEST_URL || "http://localhost:3000";
const expectedUrl = new URL("/products/elitebook-840", base).href;

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.TEST_BROWSER_PATH || undefined,
  });
  const errors = [];
  try {
    await fs.mkdir("test-results", { recursive: true });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    context.setDefaultTimeout(30000);
    context.setDefaultNavigationTimeout(120000);
    await context.grantPermissions(["clipboard-read", "clipboard-write"], {
      origin: new URL(base).origin,
    });
    // Never open the operating system share sheet or send a real social message.
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: undefined,
      });
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${expectedUrl}?source=test#specifications`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => document.fonts.status === "loaded");
    await page.waitForFunction(
      () =>
        Number(
          getComputedStyle(document.querySelector("main").parentElement)
            .opacity,
        ) > 0.99,
    );
    const productName = await page.locator("h1").innerText();
    assert.match(productName, /EliteBook/);
    const trigger = page.getByRole("button", {
      name: "اشتراک گذاری",
      exact: true,
    });
    const dialog = page.getByRole("dialog", {
      name: "این انتخاب را به اشتراک بگذار",
    });
    async function open() {
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector("main").parentElement)
              .opacity,
          ) > 0.99,
      );
      await trigger.click();
      await dialog.waitFor();
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector(".product-share-panel"))
              .opacity,
          ) > 0.99,
      );
    }
    async function dismiss() {
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
    }
    await open();
    assert.equal(
      await page.getByLabel("لینک مستقیم محصول").inputValue(),
      expectedUrl,
    );
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    assert.equal(
      await dialog.getByRole("button", { name: "سایر برنامه‌ها" }).count(),
      0,
    );
    const whatsapp = new URL(
      await page
        .getByRole("link", { name: "اشتراک گذاری در واتساپ" })
        .getAttribute("href"),
    );
    assert.equal(
      whatsapp.searchParams.get("text"),
      `${productName}\n${expectedUrl}`,
    );
    const telegram = new URL(
      await page
        .getByRole("link", { name: "اشتراک گذاری در تلگرام" })
        .getAttribute("href"),
    );
    assert.equal(telegram.searchParams.get("url"), expectedUrl);
    const facebook = new URL(
      await page
        .getByRole("link", { name: "اشتراک گذاری در فیسبوک" })
        .getAttribute("href"),
    );
    assert.equal(facebook.searchParams.get("u"), expectedUrl);
    const email = new URL(
      await page
        .getByRole("link", { name: "اشتراک گذاری در ایمیل" })
        .getAttribute("href"),
    );
    assert.equal(
      email.searchParams.get("body"),
      `${productName}\n${expectedUrl}`,
    );
    await page.getByRole("button", { name: "کپی لینک", exact: true }).click();
    await page
      .getByRole("status")
      .filter({ hasText: "لینک محصول کپی شد." })
      .waitFor();
    const copiedUrl = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(copiedUrl, expectedUrl);
    await page.screenshot({ path: "test-results/product-share-desktop.png" });
    await dismiss();
    assert.equal(
      await trigger.evaluate((element) => document.activeElement === element),
      true,
    );
    await open();
    await page.locator("h1").click();
    await dialog.waitFor({ state: "hidden" });

    // A recipient with a fresh session lands directly on the copied product.
    const recipient = await browser.newContext();
    const recipientPage = await recipient.newPage();
    recipientPage.setDefaultNavigationTimeout(120000);
    await recipientPage.goto(copiedUrl, { waitUntil: "domcontentloaded" });
    assert.equal(await recipientPage.locator("h1").innerText(), productName);
    assert.equal(
      new URL(recipientPage.url()).pathname,
      "/products/elitebook-840",
    );
    await recipient.close();

    // Native sharing success, cancellation, and unavailable service are handled.
    await page.evaluate(() => {
      window.shareOutcome = "success";
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data) => {
          window.sharedProduct = data;
          if (window.shareOutcome === "cancel")
            throw new DOMException("Cancelled", "AbortError");
          if (window.shareOutcome === "error")
            throw new DOMException("Unavailable", "NotAllowedError");
        },
      });
    });
    await open();
    await page
      .getByRole("button", { name: "سایر برنامه‌ها", exact: true })
      .click();
    await dialog.waitFor({ state: "hidden" });
    assert.equal(
      (await page.evaluate(() => window.sharedProduct)).url,
      expectedUrl,
    );
    await page.evaluate(() => {
      window.shareOutcome = "cancel";
    });
    await open();
    await page
      .getByRole("button", { name: "سایر برنامه‌ها", exact: true })
      .click();
    await page
      .getByRole("button", { name: "سایر برنامه‌ها", exact: true })
      .waitFor();
    assert.equal(await dialog.getByRole("status").innerText(), "");
    await page.evaluate(() => {
      window.shareOutcome = "error";
    });
    await page
      .getByRole("button", { name: "سایر برنامه‌ها", exact: true })
      .click();
    await dialog
      .getByRole("status")
      .filter({ hasText: "از گزینه‌های بالا یا کپی لینک استفاده کن" })
      .waitFor();
    await dismiss();

    // Clipboard denial has a legacy fallback and a selectable manual link.
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async () => {
            throw new DOMException("Denied", "NotAllowedError");
          },
        },
      });
      document.execCommand = () => false;
    });
    await open();
    await page.getByRole("button", { name: "کپی لینک", exact: true }).click();
    await dialog
      .getByRole("status")
      .filter({ hasText: "آن را دستی کپی کن" })
      .waitFor();
    assert.equal(
      await page
        .getByLabel("لینک مستقیم محصول")
        .evaluate((element) =>
          element.value.slice(element.selectionStart, element.selectionEnd),
        ),
      expectedUrl,
    );
    await dismiss();
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: undefined,
      });
      document.execCommand = () => true;
    });
    await open();
    await page.getByRole("button", { name: "کپی لینک", exact: true }).click();
    await dialog
      .getByRole("status")
      .filter({ hasText: "لینک محصول کپی شد." })
      .waitFor();
    await dismiss();

    for (const [width, height] of [
      [1024, 768],
      [768, 1024],
      [390, 844],
      [320, 640],
    ]) {
      await page.setViewportSize({ width, height });
      await open();
      const bounds = await dialog.boundingBox();
      assert.ok(
        bounds.x >= 15 && bounds.x + bounds.width <= width - 15,
        `Panel overflows at ${width}px`,
      );
      assert.ok(
        bounds.y >= 12 && bounds.y + bounds.height <= height - 12,
        `Panel overflows vertically at ${width}px`,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Page overflows at ${width}px`,
      );
      await page.screenshot({
        path: `test-results/product-share-${width}.png`,
      });
      await dismiss();
    }
    await page.goto(`${base}/products/thinkpad-t14`, {
      waitUntil: "domcontentloaded",
    });
    await open();
    assert.equal(
      await page.getByLabel("لینک مستقیم محصول").inputValue(),
      new URL("/products/thinkpad-t14", base).href,
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: product URLs, real clipboard copy, recipient navigation, share destinations, native share outcomes, clipboard fallbacks, keyboard dismissal, and four responsive sizes.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
