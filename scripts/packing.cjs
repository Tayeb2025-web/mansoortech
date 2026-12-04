const fs = require("node:fs/promises"),
  path = require("node:path"),
  http = require("node:http"),
  assert = require("node:assert/strict"),
  { chromium } = require("playwright");
const root = path.resolve(__dirname, "..");
(async () => {
  if (!process.env.CMS_OWNER_PASSWORD)
    throw Error("Provide CMS_OWNER_PASSWORD.");
  const out = path.join(root, "out"),
    mime = {
      ".html": "text/html",
      ".js": "application/javascript",
      ".css": "text/css",
      ".txt": "text/plain",
      ".woff": "font/woff",
      ".woff2": "font/woff2",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
    };
  const server = http.createServer(async (req, res) => {
    try {
      let p = path.resolve(
        out,
        "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
      );
      if (p !== out && !p.startsWith(out + path.sep)) {
        res.writeHead(403).end();
        return;
      }
      if ((await fs.stat(p)).isDirectory()) p = path.join(p, "index.html");
      res.writeHead(200, {
        "Content-Type": mime[path.extname(p)] || "application/octet-stream",
      });
      res.end(await fs.readFile(p));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.TEST_BROWSER_PATH ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
  });
  try {
    const page = await browser.newPage({
        viewport: { width: 1440, height: 1000 },
      }),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "/adminpanel/login/");
    await page
      .getByLabel("ایمیل", { exact: true })
      .fill(process.env.CMS_OWNER_EMAIL || "sayedtayebpuya2024@gmail.com");
    await page
      .getByLabel("رمز عبور", { exact: true })
      .fill(process.env.CMS_OWNER_PASSWORD);
    await page
      .getByRole("button", { name: "ورود به پنل", exact: true })
      .click();
    await page.waitForURL("**/adminpanel/?view=dashboard");
    await page.goto(base + "/adminpanel/?view=orders");
    await page.locator(".ad-table-scroll tbody tr").first().waitFor();
    const choices = page.locator("tbody input[type=checkbox]");
    assert.ok((await choices.count()) >= 2);
    await choices.nth(0).check();
    await choices.nth(1).check();
    await page.getByRole("button", { name: /چاپ برچسب انتخاب‌شده‌ها/ }).click();
    await page.waitForURL("**/adminpanel/?ids=**");
    await page.locator(".packing-preview .packing-label").first().waitFor();
    assert.equal(
      await page.locator(".packing-preview .packing-label").count(),
      2,
    );
    assert.equal(
      await page.locator(".packing-preview .packing-sheet").count(),
      1,
    );
    const selected = await page
      .locator(".packing-preview .packing-label")
      .evaluateAll((cards) =>
        cards.map((c) => ({ id: c.dataset.orderId, text: c.textContent })),
      );
    assert.ok(
      selected.every(
        (c) => c.text.includes("تلفن گیرنده") && c.text.includes("مبلغ سفارش"),
      ),
    );
    assert.equal(
      await page
        .getByRole("button", { name: "چاپ برچسب‌ها", exact: true })
        .isEnabled(),
      true,
    );
    await page
      .getByLabel("تعداد برچسب در هر A4", { exact: true })
      .selectOption("6");
    await page.getByLabel("نمایش اقلام سفارش", { exact: true }).uncheck();
    assert.equal(
      await page.locator(".packing-preview .packing-items").count(),
      0,
    );
    await page.goto(base + "/adminpanel/?view=orders");
    await page.getByLabel("انتخاب همه ردیف‌ها", { exact: true }).check();
    await page.getByRole("button", { name: /چاپ برچسب انتخاب‌شده‌ها/ }).click();
    await page.locator(".packing-preview .packing-label").first().waitFor();
    const count = await page.locator(".packing-preview .packing-label").count();
    assert.ok(count >= 8);
    assert.equal(
      await page.locator(".packing-preview .packing-sheet").count(),
      Math.ceil(count / 4),
    );
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: "print" });
    assert.equal(
      await page.locator("#packing-print .packing-label").count(),
      count,
    );
    assert.equal(await page.locator(".ad-sidebar").isVisible(), false);
    const clipped = await page
      .locator("#packing-print .packing-label")
      .evaluateAll((cards) =>
        cards
          .filter((c) => c.scrollHeight > c.clientHeight + 1)
          .map((c) => c.dataset.orderId),
      );
    assert.deepEqual(
      clipped,
      [],
      "Every recipient label must fit without clipping",
    );
    await fs.mkdir(path.join(root, "test-results/packing"), {
      recursive: true,
    });
    await page.pdf({
      path: path.join(root, "test-results/packing/packing-labels-a4.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: false,
    });
    assert.deepEqual(errors, []);
    console.log(
      "PASS packing: multi-selection, all filtered rows, 4/6 A4 layout, item visibility, isolated print output, no clipping or runtime errors.",
    );
  } finally {
    await browser.close();
    await new Promise((r) => server.close(r));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
