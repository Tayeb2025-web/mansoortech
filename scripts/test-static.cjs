const fs = require("node:fs/promises");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "..", "out");
const mime = { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp4": "video/mp4", ".woff": "font/woff", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const file = path.resolve(root, "." + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    const info = await fs.stat(file);
    if (info.isDirectory() && !url.pathname.endsWith("/")) { res.writeHead(301, { Location: url.pathname + "/" + url.search }); res.end(); return; }
    const target = info.isDirectory() ? path.join(file, "index.html") : file;
    const bytes = await fs.readFile(target);
    const contentType = mime[path.extname(target)] || "application/octet-stream";
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    if (range) {
      const begin = Number(range[1]);
      const end = Math.min(range[2] ? Number(range[2]) : bytes.length - 1, bytes.length - 1);
      if (begin > end) { res.writeHead(416, { "Content-Range": `bytes */${bytes.length}` }); res.end(); return; }
      res.writeHead(206, { "Content-Type": contentType, "Content-Range": `bytes ${begin}-${end}/${bytes.length}`, "Content-Length": end - begin + 1, "Accept-Ranges": "bytes" });
      res.end(bytes.subarray(begin, end + 1));
      return;
    }
    res.writeHead(200, { "Content-Type": contentType, "Content-Length": bytes.length, "Accept-Ranges": "bytes" });
    res.end(bytes);
  } catch { res.writeHead(404); res.end("Not found"); }
});

(async () => {
  await fs.access(path.join(root, "index.html"));
  for (const forbidden of [".data", ".next", "api", "adminpanel", "node_modules", "package.json"]) {
    assert.equal(await fs.stat(path.join(root, forbidden)).then(() => true, () => false), false, `Unexpected server/private artifact: ${forbidden}`);
  }
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true, executablePath: process.env.TEST_BROWSER_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    context.setDefaultNavigationTimeout(90000);
    const page = await context.newPage();
    page.setDefaultTimeout(45000);
    const errors = [], failed = [], apiCalls = [];
    page.on("pageerror", (error) => errors.push(`${new URL(page.url()).pathname}: ${error.message}`));
    page.on("response", (response) => { if (response.url().startsWith(base) && response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
    page.on("request", (request) => { if (new URL(request.url()).pathname.startsWith("/api/")) apiCalls.push(request.url()); });
    for (const route of ["/", "/about/", "/brands/", "/offers/", "/support/", "/contact/", "/custom-build/", "/login/", "/register/", "/shop/"]) {
      assert.equal((await page.goto(base + route, { waitUntil: "networkidle" })).status(), 200, route);
      if (route === "/support/") assert.equal(await page.getByRole("heading", { name: "پیش از خرید، شرایط را بشناس", exact: true }).count(), 1, "Published content on static support page");
    }
    await page.waitForSelector(".catalog-toolbar");
    assert.equal(await page.locator('.mt-header-links a[aria-current="page"]').count(), 1, "Active navigation on a trailing-slash route");
    assert.equal(await page.locator(".product-card").count(), 8);
    await page.goto(base + "/shop?brand=Lenovo&ram=16", { waitUntil: "networkidle" });
    assert.equal(await page.locator(".product-card").count(), 3);
    await page.getByLabel("مرتب‌سازی محصولات").selectOption("price-asc");
    await page.waitForFunction(() => document.querySelector(".product-card h3")?.textContent.includes("ThinkPad T14"));
    await page.goto(base + "/shop/?q=unfindable", { waitUntil: "networkidle" });
    assert.equal(await page.locator(".product-card").count(), 0);
    const products = await fs.readdir(path.join(root, "products"));
    for (const id of products) assert.equal((await fetch(base + `/products/${id}/`)).status, 200, id);
    await page.goto(base + "/products/thinkpad-t14/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "افزودن به سبد خرید", exact: true }).click();
    await page.goto(base + "/cart/", { waitUntil: "networkidle" });
    assert.equal(await page.locator(".cart-item").count(), 1);
    await page.getByRole("button", { name: "افزایش تعداد ThinkPad T14" }).click();
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await page.locator(".quantity span").textContent(), "۲");
    await page.goto(base + "/checkout/", { waitUntil: "networkidle" });
    assert.match(await page.locator(".notice").textContent(), /ثبت سفارش و پرداخت آنلاین در حال حاضر فعال نیست/);
    assert.equal(await page.locator("form").count(), 0);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await fs.mkdir(path.resolve(__dirname, "..", "test-results", "static-export"), { recursive: true });
    await page.goto(base, { waitUntil: "networkidle" });
    await page.waitForSelector(".pin-spacer .cinematic-hero");
    await page.screenshot({ path: path.resolve(__dirname, "..", "test-results", "static-export", "home.png") });
    const mobile = await context.newPage();
    await mobile.setViewportSize({ width: 390, height: 844 });
    for (const route of ["/", "/shop/", "/products/thinkpad-t14/"]) {
      await mobile.goto(base + route, { waitUntil: "domcontentloaded" });
      await mobile.waitForSelector(".navigation");
      await mobile.evaluate(() => document.fonts.ready);
      assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Mobile overflow: " + route);
    }
    assert.deepEqual(apiCalls, [], "Static site must not call server APIs");
    assert.deepEqual(errors, [], "Browser errors");
    assert.deepEqual(failed, [], "Missing assets or routes");
    console.log(`PASS: static routes, ${products.length} product pages, assets, filters/sorting, persistent cart, static checkout, mobile layout, no API calls or private/server artifacts.`);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => server.close());
