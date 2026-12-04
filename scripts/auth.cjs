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
      ["small-mobile", { width: 320, height: 740 }],
    ]) {
      const context = await browser.newContext({ viewport });
      context.setDefaultNavigationTimeout(120000);
      context.setDefaultTimeout(60000);
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(base + "/shop", { waitUntil: "domcontentloaded" });
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector("main").parentElement)
              .opacity,
          ) > 0.99,
      );
      const profile = page.locator(".profile-button");
      assert.equal(await profile.getAttribute("href"), "/login");
      const profileBox = await profile.boundingBox();
      const searchBox = await page
        .getByRole("button", { name: "جستجوی محصولات", exact: true })
        .boundingBox();
      assert.ok(
        profileBox.x > searchBox.x,
        "Profile sits to the right of search, as marked",
      );
      await profile.click();
      await page.waitForURL("**/login");
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector("main").parentElement)
              .opacity,
          ) > 0.99,
      );
      await page.getByLabel("ایمیل", { exact: true }).fill("demo@example.com");
      await page.getByLabel("رمز عبور", { exact: true }).fill("Demo-pass-42");
      assert.equal(
        await page.locator("#password").getAttribute("type"),
        "password",
      );
      await page
        .getByRole("button", { name: "نمایش رمز عبور", exact: true })
        .click();
      assert.equal(
        await page.locator("#password").getAttribute("type"),
        "text",
      );
      await page
        .getByRole("button", { name: "پنهان کردن رمز عبور", exact: true })
        .click();
      await page.screenshot({ path: `test-results/login-${name}.png` });
      await page
        .getByRole("button", { name: "ورود به حساب", exact: true })
        .click();
      await page.waitForSelector(".auth-success");
      assert.match(
        await page.locator(".auth-success").innerText(),
        /ورود واقعی انجام نشده/,
      );
      await page
        .locator(".auth-tabs")
        .getByRole("link", { name: "ثبت‌نام", exact: true })
        .click();
      await page.waitForURL("**/register");
      await page
        .getByLabel("نام و نام خانوادگی", { exact: true })
        .fill("کاربر آزمایشی");
      await page.getByLabel("ایمیل", { exact: true }).fill("demo@example.com");
      await page.getByLabel("رمز عبور", { exact: true }).fill("Demo-pass-42");
      await page
        .getByLabel("تکرار رمز عبور", { exact: true })
        .fill("Different-42");
      await page
        .getByRole("button", { name: "ساخت حساب کاربری", exact: true })
        .click();
      await page.locator(".auth-form").getByRole("alert").waitFor();
      assert.match(
        await page.locator(".auth-form").getByRole("alert").innerText(),
        /یکسان نیستند/,
      );
      assert.equal(await page.locator(".auth-success").count(), 0);
      await page
        .getByLabel("تکرار رمز عبور", { exact: true })
        .fill("Demo-pass-42");
      await page.screenshot({
        path: `test-results/register-${name}.png`,
        fullPage: true,
      });
      await page
        .getByRole("button", { name: "ساخت حساب کاربری", exact: true })
        .click();
      await page.waitForSelector(".auth-success");
      assert.match(
        await page.locator(".auth-success").innerText(),
        /حسابی ساخته نشده/,
      );
      const storage = await page.evaluate(() =>
        JSON.stringify({ ...localStorage, ...sessionStorage }),
      );
      assert.ok(
        !storage.includes("Demo-pass-42") &&
          !storage.includes("demo@example.com"),
        "Credentials are never persisted",
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "No horizontal overflow",
      );
      assert.deepEqual(errors, []);
      console.log(
        `PASS ${name}: profile position and routing, login/register, password visibility, mismatch validation, demo result, no stored credentials or overflow.`,
      );
      await context.close();
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
