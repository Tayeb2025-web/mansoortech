const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { randomUUID } = require("node:crypto");
const base = process.env.TEST_URL || "http://127.0.0.1:3003";
const browserPath =
  process.env.TEST_BROWSER_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: browserPath,
  });
  const context = await browser.newContext({
    viewport: { width: 1512, height: 1050 },
  });
  context.setDefaultTimeout(45000);
  context.setDefaultNavigationTimeout(120000);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  async function state() {
    const r = await context.request.get(base + "/api/admin/state");
    assert.equal(r.status(), 200, await r.text());
    return r.json();
  }
  async function command(data, success = true) {
    const r = await context.request.post(base + "/api/admin/command", { data });
    if (success) assert.equal(r.status(), 200, await r.text());
    else assert.notEqual(r.status(), 200, "Invalid mutation should fail");
    return r.json();
  }
  async function order(data, success = true) {
    const r = await context.request.post(base + "/api/store/orders", { data });
    if (success) assert.equal(r.status(), 200, await r.text());
    else assert.notEqual(r.status(), 200);
    return r.json();
  }
  const input = (productId, key = randomUUID(), quantity = 1) => ({
    name: "مشتری آزمایشی پنل",
    phone: "0700000099",
    city: "کابل",
    address: "نشانی ساختگی تست",
    method: "cash",
    items: [{ id: productId, quantity }],
    key,
  });
  try {
    await fs.mkdir("test-results", { recursive: true });
    assert.equal(
      (await context.request.get(base + "/api/admin/state")).status(),
      401,
    );
    await page.goto(base + "/adminpanel");
    await page.waitForURL("**/adminpanel/login");
    await page.screenshot({
      path: "test-results/admin-login.png",
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "ورود به محیط آزمایشی", exact: true })
      .click();
    await page.waitForURL("**/adminpanel/dashboard");
    await page
      .getByRole("heading", { name: "یک نگاه، به امروز فروشگاه." })
      .waitFor();
    if (process.env.TEST_RESET_DEMO === "true") {
      await command({ action: "reset", data: { confirmation: "RESET DEMO" } });
      await page.reload();
      await page
        .getByRole("heading", { name: "یک نگاه، به امروز فروشگاه." })
        .waitFor();
    }
    assert.equal(
      await page
        .locator(".navigation,.mt-header,.cinematic-hero,footer.footer")
        .count(),
      0,
    );
    await page.waitForFunction(() => document.fonts.status === "loaded");
    await page.screenshot({
      path: "test-results/admin-dashboard.png",
      fullPage: true,
    });
    await page.getByRole("button", { name: "تغییر حالت روشن و تاریک" }).click();
    assert.ok(await page.locator(".ad-dark").count());
    await page.screenshot({
      path: "test-results/admin-dashboard-dark.png",
      fullPage: true,
    });
    await page.getByRole("button", { name: "تغییر حالت روشن و تاریک" }).click();
    await page.goto(base + "/adminpanel/products");
    await page
      .getByRole("heading", { name: "محصولات، برای هر انتخاب." })
      .waitFor();
    await page.screenshot({
      path: "test-results/admin-products.png",
      fullPage: true,
    });
    await page.getByLabel("جست‌وجو در جدول").fill("ThinkPad");
    await page.waitForTimeout(300);
    assert.equal(await page.locator("tbody tr").count(), 2);
    await page.goto(base + "/adminpanel/products/thinkpad-t14/edit");
    await page
      .getByRole("button", { name: "قیمت و فروش", exact: true })
      .click();
    await page.getByLabel("قیمت فروش *", { exact: true }).fill("25000");
    await page
      .getByRole("button", { name: "ذخیره محصول", exact: true })
      .click();
    await page.waitForURL("**/adminpanel/products/thinkpad-t14");
    assert.equal(
      (await state()).products.find((p) => p.id === "thinkpad-t14").price,
      25000,
    );
    const publicData = await (
      await context.request.get(base + "/api/store")
    ).json();
    assert.equal(
      publicData.products.find((p) => p.id === "thinkpad-t14").price,
      25000,
    );
    const seedOrder = (await state()).orders.find(
      (o) => o.id === "MT-2026-1041",
    );
    assert.equal(
      seedOrder.items[0].price,
      24500,
      "Historical price must remain unchanged",
    );
    for (const route of [
      "categories",
      "brands",
      "inventory",
      "inventory/transactions",
      "inventory/stocktaking",
      "orders",
      "payments",
      "customers",
      "requests",
      "warranties",
      "service-cases",
      "returns",
      "discounts",
      "suppliers",
      "purchases",
      "accounting",
      "invoices",
      "content",
      "notifications",
      "administrators",
      "security/logs",
      "settings",
    ]) {
      const response = await page.goto(`${base}/adminpanel/${route}`);
      assert.equal(response.status(), 200, route);
      await page.locator(".ad-page-heading h1").first().waitFor();
      assert.equal(await page.locator(".ad-error").count(), 0, route);
    }
    await page.goto(base + "/adminpanel/products/create");
    await page
      .getByLabel("نام محصول *", { exact: true })
      .fill("ماوس نمونه بررسی پنل");
    await page.getByLabel("شناسه و آدرس انگلیسی *").fill("admin-test-mouse");
    await page.getByLabel("SKU یکتا *").fill("TEST-MOUSE-001");
    await page
      .getByLabel("نوع محصول", { exact: true })
      .selectOption("accessory");
    await page.getByLabel("برند", { exact: true }).selectOption("Generic");
    await page.getByLabel("وضعیت انتشار").selectOption("published");
    await page
      .getByLabel("توضیح محصول *")
      .fill("لوازم جانبی ساختگی برای بررسی جریان ثبت و انتشار محصول.");
    await page
      .getByRole("button", { name: "قیمت و فروش", exact: true })
      .click();
    await page.getByLabel("بهای خرید *").fill("600");
    await page.getByLabel("قیمت فروش *").fill("1000");
    await page.getByLabel("تعداد اولیه دستگاه / کالا").fill("1");
    await page
      .getByRole("button", { name: "ذخیره محصول", exact: true })
      .click();
    await page.waitForURL("**/adminpanel/products/admin-test-mouse");
    const duplicateKey = randomUUID();
    const concurrent = await Promise.all([
      order(input("admin-test-mouse", duplicateKey)),
      order(input("admin-test-mouse", duplicateKey)),
    ]);
    assert.equal(
      concurrent[0].id,
      concurrent[1].id,
      "Idempotent order requests",
    );
    await order(input("admin-test-mouse"), false);
    let current = await state();
    assert.equal(
      current.products.find((p) => p.id === "admin-test-mouse").availableCount,
      0,
    );
    await command({
      action: "order",
      id: concurrent[0].id,
      data: { status: "cancelled" },
    });
    assert.equal(
      (await state()).products.find((p) => p.id === "admin-test-mouse")
        .availableCount,
      1,
    );
    const laptop = await order(input("thinkpad-t14"));
    const repeated = await order(input("thinkpad-t14", randomUUID()));
    current = await state();
    const allocated = current.orders
      .filter((o) => [laptop.id, repeated.id].includes(o.id))
      .flatMap((o) => o.items.flatMap((i) => i.deviceIds));
    assert.equal(new Set(allocated).size, 2, "No device double assignment");
    await command(
      { action: "order", id: laptop.id, data: { status: "delivered" } },
      false,
    );
    const payment = current.payments.find((p) => p.orderId === laptop.id);
    await command({
      action: "payment",
      id: payment.id,
      data: { status: "success", reference: "DEMO-TEST-PAID" },
    });
    await command(
      {
        action: "payment",
        id: payment.id,
        data: { status: "success", reference: "DEMO-TEST-PAID" },
      },
      false,
    );
    await command(
      { action: "order", id: laptop.id, data: { status: "cancelled" } },
      false,
    );
    for (const status of [
      "confirmed",
      "preparing",
      "ready",
      "shipped",
      "delivered",
      "completed",
    ])
      await command({ action: "order", id: laptop.id, data: { status } });
    await command({
      action: "entity",
      module: "returns",
      data: {
        name: "مرجوعی تست",
        orderId: laptop.id,
        reason: "بررسی نمونه",
        notes: "",
        status: "new",
      },
    });
    const ret = (await state()).entities.returns.find(
      (r) => r.orderId === laptop.id,
    );
    await command(
      {
        action: "entity",
        module: "returns",
        id: ret.id,
        data: { ...ret, status: "closed" },
      },
      false,
    );
    await command({
      action: "entity",
      module: "returns",
      id: ret.id,
      data: {
        ...ret,
        notes: "سریال و وضعیت دستگاه تطبیق داده شد",
        status: "approved",
      },
    });
    await command({ action: "receiveReturn", id: ret.id });
    await command({ action: "receiveReturn", id: ret.id }, false);
    const receivedReturn = (await state()).entities.returns.find(
      (r) => r.id === ret.id,
    );
    await command({
      action: "entity",
      module: "returns",
      id: ret.id,
      data: { ...receivedReturn, status: "closed" },
    });
    assert.equal(
      (await state()).entities.returns.find((r) => r.id === ret.id).status,
      "closed",
    );
    await command(
      {
        action: "entity",
        module: "returns",
        id: ret.id,
        data: { ...receivedReturn, status: "approved" },
      },
      false,
    );
    const refundData = {
      paymentId: payment.id,
      returnId: ret.id,
      amount: 1000,
      reason: "بازپرداخت جزئی نمونه",
      key: randomUUID(),
    };
    await command({ action: "refund", data: refundData });
    await command({ action: "refund", data: refundData });
    assert.equal(
      (await state()).refunds.filter((r) => r.paymentId === payment.id).length,
      1,
    );
    await command(
      {
        action: "refund",
        data: { ...refundData, amount: 999999, key: randomUUID() },
      },
      false,
    );
    const requestResponse = await context.request.post(
      base + "/api/store/requests",
      {
        data: {
          name: "متقاضی ساختگی",
          phone: "0700000098".replace(/[0-9]/g, (n) =>
            String.fromCharCode(1776 + Number(n)),
          ),
          type: "configuration",
          use: "برنامه‌نویسی",
          budget: 30000,
          message: "رم ۳۲ و حافظه یک ترابایت",
          key: randomUUID(),
        },
      },
    );
    assert.equal(requestResponse.status(), 200, await requestResponse.text());
    const requestRecord = (await state()).entities.requests.find(
      (r) => r.name === "متقاضی ساختگی",
    );
    assert.equal(requestRecord.phone, "0700000098");
    const testProduct = (await state()).products.find(
      (p) => p.id === "admin-test-mouse",
    );
    await command(
      {
        action: "product",
        id: testProduct.id,
        data: { ...testProduct, price: -1 },
      },
      false,
    );
    await command(
      {
        action: "stock",
        data: {
          productId: "admin-test-mouse",
          quantity: -999,
          notes: "موجودی منفی ممنوع",
        },
      },
      false,
    );
    await command({ action: "receivePurchase", id: "purchase-1" });
    await command({ action: "receivePurchase", id: "purchase-1" }, false);
    const supplierPayment = {
      purchaseId: "purchase-1",
      amount: 1000,
      reference: "DEMO-SUPPLIER",
      key: randomUUID(),
    };
    await command({ action: "supplierPayment", data: supplierPayment });
    await command({ action: "supplierPayment", data: supplierPayment });
    assert.equal(
      (await state()).entities.purchases.find((p) => p.id === "purchase-1")
        .paid,
      21000,
    );
    await command(
      {
        action: "stocktake",
        data: {
          productId: "admin-test-mouse",
          expected: 0,
          counted: 2,
          notes: "شمارش نمونه",
          key: randomUUID(),
        },
      },
      false,
    );
    const countKey = randomUUID();
    await command({
      action: "stocktake",
      data: {
        productId: "admin-test-mouse",
        expected: 1,
        counted: 2,
        notes: "شمارش نمونه",
        key: countKey,
      },
    });
    await command({
      action: "stocktake",
      data: {
        productId: "admin-test-mouse",
        expected: 1,
        counted: 2,
        notes: "شمارش نمونه",
        key: countKey,
      },
    });
    assert.equal(
      (await state()).products.find((p) => p.id === "admin-test-mouse")
        .availableCount,
      2,
    );
    const existingDevice = (await state()).devices.find(
      (d) => d.status === "ready",
    );
    await command({ action: "device", data: { ...existingDevice } }, false);
    await command({
      action: "entity",
      module: "warehouses",
      data: {
        name: "انبار تست انتقال",
        code: "TEST-WH-02",
        manager: "نمونه",
        address: "نشانی ساختگی",
        status: "active",
      },
    });
    const warehouse = (await state()).entities.warehouses.find(
      (w) => w.code === "TEST-WH-02",
    );
    await command({
      action: "device",
      id: existingDevice.id,
      data: { ...existingDevice, warehouse: warehouse.id },
    });
    assert.ok(
      (await state()).movements.some(
        (m) => m.reference === existingDevice.id && m.type === "انتقال انبار",
      ),
    );
    const imageFile = await fs.readFile("public/images/thinkpad-laptop.webp");
    const upload = await context.request.post(base + "/api/admin/media", {
      multipart: {
        file: {
          name: "sample.webp",
          mimeType: "image/webp",
          buffer: imageFile,
        },
      },
    });
    assert.equal(upload.status(), 200, await upload.text());
    const uploaded = await upload.json();
    const served = await context.request.get(base + uploaded.url);
    assert.equal(served.status(), 200);
    assert.match(served.headers()["content-type"], /image\/webp/);
    const invalidUpload = await context.request.post(
      base + "/api/admin/media",
      {
        multipart: {
          file: {
            name: "unsafe.svg",
            mimeType: "image/svg+xml",
            buffer: Buffer.from("<svg/>"),
          },
        },
      },
    );
    assert.notEqual(invalidUpload.status(), 200);
    const cartContext = await browser.newContext();
    const cartPage = await cartContext.newPage();
    await cartPage.goto(base + "/cart");
    await cartPage.evaluate(() =>
      localStorage.setItem(
        "mansoortech-cart",
        JSON.stringify([{ id: "admin-test-mouse", quantity: 1 }]),
      ),
    );
    await cartPage.reload();
    await cartPage.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("mansoortech-cart") || "[]").length ===
        1,
    );
    await command({
      action: "archive",
      module: "products",
      id: "admin-test-mouse",
    });
    await cartPage.evaluate(() => window.dispatchEvent(new Event("focus")));
    await cartPage.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("mansoortech-cart") || "[]").length ===
        0,
    );
    await cartContext.close();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + "/adminpanel/dashboard");
    await page
      .getByRole("heading", { name: "یک نگاه، به امروز فروشگاه." })
      .waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Mobile dashboard overflow",
    );
    await page.screenshot({
      path: "test-results/admin-dashboard-mobile.png",
      fullPage: true,
    });
    await page.getByRole("button", { name: "باز کردن منوی مدیریت" }).click();
    await page.locator(".ad-sidebar-open").waitFor();
    await page.screenshot({
      path: "test-results/admin-menu-mobile.png",
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "بستن منوی مدیریت", exact: true })
      .click();
    await page.goto(base + "/adminpanel/products");
    await page.locator(".ad-table-card").waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Mobile products overflow",
    );
    await page.goto(base + "/adminpanel/products/create");
    await page.locator(".ad-edit-layout").waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Mobile product form overflow",
    );
    await context.request.post(base + "/api/admin/session", {
      data: { role: "analyst" },
    });
    const denied = await context.request.post(base + "/api/admin/command", {
      data: { action: "archive", module: "products", id: "admin-test-mouse" },
    });
    assert.notEqual(denied.status(), 200);
    const analyst = await state();
    assert.ok(analyst.orders.every((o) => o.phone === "••••••"));
    await context.request.post(base + "/api/admin/session", {
      data: { role: "content" },
    });
    const contentState = await state();
    assert.equal(contentState.orders.length, 0);
    const forged = await context.request.post(base + "/api/admin/command", {
      data: {
        action: "payment",
        module: "content",
        id: payment.id,
        data: { status: "success", reference: "FORGED" },
      },
    });
    assert.notEqual(forged.status(), 200);
    await context.request.post(base + "/api/admin/session", {
      data: { role: "admin" },
    });
    const crossOrigin = await context.request.post(
      base + "/api/admin/command",
      {
        headers: { Origin: "https://untrusted.example" },
        data: { action: "markRead" },
      },
    );
    assert.notEqual(crossOrigin.status(), 200);
    assert.deepEqual(errors, [], "Browser runtime errors");
    console.log(
      "PASS: all admin routes, product UI, storefront price sync, immutable order snapshot, atomic stock reservations, idempotency, cancellation, payment, purchase receiving, returns, refund bounds, Persian phone normalization, role authorization, origin protection, desktop/dark/mobile layouts.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
