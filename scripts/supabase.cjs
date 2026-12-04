const fs = require("node:fs/promises");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { createClient } = require("@supabase/supabase-js");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "..");
(async () => {
  const env = Object.fromEntries(
    (await fs.readFile(path.join(root, ".env.local"), "utf8"))
      .split(/\r?\n/)
      .filter((l) => l.includes("="))
      .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
  );
  const url = env.NEXT_PUBLIC_SUPABASE_URL,
    key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const users = JSON.parse(
    await fs.readFile(
      path.join(root, ".data/supabase-test-users.json"),
      "utf8",
    ),
  );
  const clients = {};
  const tokens = {};
  for (const user of users) {
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const result = await client.auth.signInWithPassword({
      email: user.email,
      password: user.password,
    });
    assert.equal(result.error, null, result.error?.message);
    clients[user.role] = client;
    tokens[user.role] = result.data.session.access_token;
  }
  const call = async (
    operation,
    data,
    role,
    origin = "https://higgsrad.ir",
  ) => {
    const response = await fetch(url + "/functions/v1/mansoortech-api", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Origin: origin,
        ...(role ? { Authorization: "Bearer " + tokens[role] } : {}),
      },
      body: JSON.stringify({ operation, data }),
    });
    return { status: response.status, body: await response.json() };
  };
  const ok = async (operation, data, role = "admin") => {
    const r = await call(operation, data, role);
    assert.equal(r.status, 200, r.body.error || operation);
    return r.body;
  };
  const command = async (data) => ok("command", data);
  const state = () => ok("adminState");
  const previousIds = await fs
    .readFile(path.join(root, ".data/supabase-test-records.json"), "utf8")
    .then(JSON.parse, () => ({ products: [], orders: [] }));
  const ids = {
    ...previousIds,
    phone:
      "07" + String(Math.floor(Math.random() * 100000000)).padStart(8, "0"),
  };
  ids.phones = [
    ...(previousIds.phones || [previousIds.phone].filter(Boolean)),
    ids.phone,
  ];
  const save = () =>
    fs.writeFile(
      path.join(root, ".data/supabase-test-records.json"),
      JSON.stringify(ids),
    );
  await save();
  const catalog = await ok("catalog", undefined, null);
  assert.ok(catalog.products.length >= 8);
  assert.ok(
    catalog.products.every(
      (p) => !("cost" in p) && !("sku" in p) && !("stock" in p),
    ),
  );
  assert.equal((await call("adminState")).status, 401);
  for (const endpoint of ["mt_orders?select=*", "rpc/mt_read_state"]) {
    const r = await fetch(url + "/rest/v1/" + endpoint, {
      method: endpoint.startsWith("rpc") ? "POST" : "GET",
      headers: { apikey: key, "Content-Type": "application/json" },
    });
    assert.notEqual(r.status, 200, "Private database access must fail");
  }
  assert.equal(
    (await call("catalog", undefined, null, "https://untrusted.example"))
      .status,
    403,
  );
  const analyst = await ok("adminState", undefined, "analyst");
  assert.ok(analyst.orders.every((o) => o.phone === "••••••"));
  await clients.analyst.auth.updateUser({
    data: { role: "admin", is_admin: true },
  });
  assert.equal(
    (await ok("adminState", undefined, "analyst")).session.role,
    "analyst",
  );
  assert.notEqual(
    (
      await call(
        "command",
        { action: "settings", data: (await state()).settings },
        "analyst",
      )
    ).status,
    200,
  );
  assert.equal((await call("adminState", undefined, "customer")).status, 403);
  console.log(
    "PASS cloud permissions: public catalogue, private tables/RPC, JWT roles, metadata forgery, customer isolation, CORS.",
  );
  const requestInput = {
    name: "آزمون مشاوره Supabase",
    phone: ids.phone,
    type: "consultation",
    use: "برنامه‌نویسی",
    budget: 20000,
    message: "درخواست موقت آزمون اتصال",
    key: randomUUID(),
  };
  const consultation = await ok("consultation", requestInput, null);
  const repeated = await ok("consultation", requestInput, null);
  assert.equal(consultation.id, repeated.id);
  ids.requests = [...(previousIds.requests || []), consultation.id];
  await save();
  const initial = await state();
  assert.ok(initial.entities.requests.some((r) => r.id === consultation.id));
  assert.ok(
    catalog.products
      .filter((p) => !p.id.startsWith("cloud-test-"))
      .every((p) =>
        p.image.startsWith(url + "/storage/v1/object/public/product-media/"),
      ),
  );
  const template = initial.products.find((p) => p.category === "accessory");
  const productId = "cloud-test-" + randomUUID().slice(0, 8);
  ids.products.push(productId);
  await save();
  const testProduct = {
    ...template,
    id: productId,
    name: "آزمون اتصال Supabase",
    sku: "CLOUD-" + randomUUID().slice(0, 8),
    price: 1000,
    oldPrice: 0,
    cost: 400,
    stock: 1,
    status: "published",
    description: "محصول موقت برای آزمون اتصال فروشگاه استاتیک و Supabase.",
  };
  await command({ action: "product", data: testProduct });
  assert.equal(
    (await ok("catalog", undefined, null)).products.find(
      (p) => p.id === productId,
    ).price,
    1000,
  );
  const orderInput = (id, keyValue = randomUUID()) => ({
    name: "آزمون اتصال Supabase",
    phone: ids.phone,
    city: "کابل",
    address: "نشانی موقت آزمون",
    method: "cash",
    items: [{ id, quantity: 1 }],
    key: keyValue,
  });
  const input = orderInput(productId);
  const same = await Promise.all([
    ok("checkout", input, "customer"),
    ok("checkout", input, "customer"),
  ]);
  assert.equal(same[0].id, same[1].id);
  ids.orders.push(same[0].id);
  await save();
  assert.notEqual(
    (await call("checkout", orderInput(productId), "customer")).status,
    200,
  );
  assert.equal(
    (await ok("myOrders", undefined, "customer")).find(
      (o) => o.id === same[0].id,
    ).items[0].price,
    1000,
  );
  assert.ok(
    (await ok("myOrders", undefined, "analyst")).every(
      (o) => o.id !== same[0].id,
    ),
  );
  assert.ok(
    (await ok("myOrders", undefined, "customer")).every((o) =>
      o.items.every((i) => !("cost" in i)),
    ),
  );
  await command({
    action: "product",
    id: productId,
    data: { ...testProduct, price: 1200 },
  });
  assert.equal(
    (await state()).orders.find((o) => o.id === same[0].id).items[0].price,
    1000,
  );
  await command({
    action: "order",
    id: same[0].id,
    data: { status: "cancelled" },
  });
  assert.equal(
    (await state()).products.find((p) => p.id === productId).availableCount,
    1,
  );
  const laptopId = "cloud-test-laptop-" + randomUUID().slice(0, 8);
  ids.products.push(laptopId);
  await save();
  const laptop = {
    ...initial.products.find((p) => p.category === "laptop"),
    id: laptopId,
    sku: "CLOUD-LAP-" + randomUUID().slice(0, 8),
    name: "لپ‌تاپ آزمون Supabase",
    stock: 1,
    price: 10000,
    cost: 5000,
    oldPrice: 0,
    status: "published",
  };
  await command({ action: "product", data: laptop });
  const device = (await state()).devices.find((d) => d.productId === laptopId);
  await command({
    action: "device",
    id: device.id,
    data: {
      ...device,
      status: "ready",
      checks: "گزارش موقت آزمون نمایشگر و شارژ",
    },
  });
  const race = await Promise.all([
    call("checkout", orderInput(laptopId), "customer"),
    call("checkout", orderInput(laptopId), "customer"),
  ]);
  assert.equal(
    race.filter((r) => r.status === 200).length,
    1,
    "A physical device must only be reserved once",
  );
  const laptopOrder = race.find((r) => r.status === 200).body;
  ids.orders.push(laptopOrder.id);
  await save();
  const payment = (await state()).payments.find(
    (p) => p.orderId === laptopOrder.id,
  );
  await command({
    action: "payment",
    id: payment.id,
    data: { status: "success", reference: "CLOUD-TEST-CASH" },
  });
  assert.notEqual(
    (
      await call(
        "command",
        {
          action: "payment",
          id: payment.id,
          data: { status: "success", reference: "CLOUD-TEST-CASH" },
        },
        "admin",
      )
    ).status,
    200,
  );
  for (const status of [
    "confirmed",
    "preparing",
    "ready",
    "shipped",
    "delivered",
    "completed",
  ])
    await command({ action: "order", id: laptopOrder.id, data: { status } });
  await command({
    action: "entity",
    module: "returns",
    data: {
      name: "مرجوعی آزمون اتصال",
      orderId: laptopOrder.id,
      reason: "آزمون موقت",
      notes: "",
      status: "new",
    },
  });
  const ret = (await state()).entities.returns.find(
    (r) => r.orderId === laptopOrder.id,
  );
  await command({
    action: "entity",
    module: "returns",
    id: ret.id,
    data: { ...ret, status: "approved", notes: "آزمون تطبیق سریال" },
  });
  await command({ action: "receiveReturn", id: ret.id });
  assert.notEqual(
    (await call("command", { action: "receiveReturn", id: ret.id }, "admin"))
      .status,
    200,
  );
  const refund = {
    paymentId: payment.id,
    returnId: ret.id,
    amount: 1000,
    reason: "آزمون بازپرداخت",
    key: randomUUID(),
  };
  await command({ action: "refund", data: refund });
  await command({ action: "refund", data: refund });
  assert.equal(
    (await state()).refunds.filter((r) => r.paymentId === payment.id).length,
    1,
  );
  assert.notEqual(
    (
      await call(
        "command",
        {
          action: "refund",
          data: { ...refund, amount: 999999, key: randomUUID() },
        },
        "admin",
      )
    ).status,
    200,
  );
  console.log(
    "PASS cloud transactions: concurrent idempotency, overselling protection, immutable order prices, serial reservation, payments, returns and refund limits.",
  );
  const image = await fs.readFile(
    path.join(root, "public/images/thinkpad-laptop.webp"),
  );
  const form = new FormData();
  form.set("file", new Blob([image], { type: "image/webp" }), "sample.webp");
  const upload = await fetch(
    url + "/functions/v1/mansoortech-api?operation=upload",
    {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: "Bearer " + tokens.admin,
        Origin: "https://higgsrad.ir",
      },
      body: form,
    },
  );
  assert.equal(upload.status, 200);
  const uploaded = await upload.json();
  ids.media = uploaded.url.split("/").pop();
  ids.medias = [
    ...(previousIds.medias || [previousIds.media].filter(Boolean)),
    ids.media,
  ];
  await save();
  assert.equal((await fetch(uploaded.url)).status, 200);
  const badForm = new FormData();
  badForm.set(
    "file",
    new Blob(["<svg/>"], { type: "image/svg+xml" }),
    "unsafe.svg",
  );
  assert.notEqual(
    (
      await fetch(url + "/functions/v1/mansoortech-api?operation=upload", {
        method: "POST",
        headers: { apikey: key, Authorization: "Bearer " + tokens.admin },
        body: badForm,
      })
    ).status,
    200,
  );
  const out = path.join(root, "out");
  for (const forbidden of [".data", ".env", "api", "node_modules"])
    assert.equal(
      await fs.stat(path.join(out, forbidden)).then(
        () => true,
        () => false,
      ),
      false,
    );
  const mime = {
    ".html": "text/html",
    ".js": "application/javascript",
    ".css": "text/css",
    ".txt": "text/plain",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".mp4": "video/mp4",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
  };
  const server = http.createServer(async (req, res) => {
    try {
      const name = path.resolve(
        out,
        "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname),
      );
      if (name !== out && !name.startsWith(out + path.sep)) {
        res.writeHead(403).end();
        return;
      }
      const stat = await fs.stat(name);
      const target = stat.isDirectory() ? path.join(name, "index.html") : name;
      const bytes = await fs.readFile(target);
      res.writeHead(200, {
        "Content-Type":
          mime[path.extname(target)] || "application/octet-stream",
      });
      res.end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.TEST_BROWSER_PATH ||
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    context.setDefaultTimeout(45000);
    const page = await context.newPage();
    const errors = [];
    const localApi = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (r.url().startsWith(base + "/api/")) localApi.push(r.url());
    });
    await page.goto(base + "/shop/");
    await page.waitForFunction(
      () => document.querySelectorAll(".product-card").length >= 8,
    );
    assert.ok(
      await page.getByText("آزمون اتصال Supabase", { exact: true }).count(),
    );
    await page.goto(base + "/product/?id=" + productId);
    await page
      .getByRole("heading", {
        name: "آزمون اتصال Supabase",
        exact: true,
        level: 1,
      })
      .waitFor();
    assert.ok((await page.locator("body").textContent()).includes("۱٬۲۰۰"));
    await page.goto(base + "/adminpanel/login/");
    await page
      .getByLabel("ایمیل", { exact: true })
      .fill(users.find((u) => u.role === "admin").email);
    await page
      .getByLabel("رمز عبور", { exact: true })
      .fill(users.find((u) => u.role === "admin").password);
    await page
      .getByRole("button", { name: "ورود به پنل", exact: true })
      .click();
    await page.waitForURL("**/adminpanel/?view=dashboard");
    await page.locator(".ad-page-heading h1").waitFor();
    for (const view of [
      "products",
      "inventory",
      "orders",
      "payments",
      "customers",
      "requests",
      "returns",
      "invoices",
      "content",
      "administrators",
      "security/logs",
      "settings",
    ]) {
      await page.goto(base + "/adminpanel/?view=" + encodeURIComponent(view));
      await page.locator(".ad-page-heading h1").waitFor();
      assert.equal(await page.locator(".ad-error").count(), 0, view);
    }
    await page.goto(
      base + "/adminpanel/?view=products%2F" + productId + "%2Fedit",
    );
    await page
      .getByRole("button", { name: "قیمت و فروش", exact: true })
      .click();
    await page.getByLabel("قیمت فروش *", { exact: true }).fill("1300");
    await page
      .getByRole("button", { name: "ذخیره محصول", exact: true })
      .click();
    await page.waitForURL("**/adminpanel/?view=products%2F" + productId);
    await page.goto(base + "/product/?id=" + productId);
    await page
      .getByRole("heading", {
        name: "آزمون اتصال Supabase",
        exact: true,
        level: 1,
      })
      .waitFor();
    assert.ok(
      (await page.locator("body").textContent()).includes("۱٬۳۰۰"),
      "The same static files must display live admin price changes",
    );
    await page.goto(base + "/adminpanel/?view=dashboard");
    await page.locator(".ad-page-heading h1").waitFor();
    await fs.mkdir(path.join(root, "test-results/supabase"), {
      recursive: true,
    });
    await page.screenshot({
      path: path.join(root, "test-results/supabase/admin-desktop.png"),
      fullPage: true,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(
      () => document.documentElement.scrollWidth <= innerWidth,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({
      path: path.join(root, "test-results/supabase/admin-mobile.png"),
      fullPage: true,
    });
    const customerContext = await browser.newContext();
    const customerPage = await customerContext.newPage();
    await customerPage.goto(base + "/login/");
    await customerPage
      .getByLabel("ایمیل", { exact: true })
      .fill(users.find((u) => u.role === "customer").email);
    await customerPage
      .getByLabel("رمز عبور", { exact: true })
      .fill(users.find((u) => u.role === "customer").password);
    await customerPage
      .getByRole("button", { name: "ورود به حساب", exact: true })
      .click();
    await customerPage.waitForURL("**/account/");
    await customerPage
      .getByText(users.find((u) => u.role === "customer").email, {
        exact: true,
      })
      .waitFor();
    assert.ok(
      await customerPage.getByText(same[0].id, { exact: true }).count(),
    );
    await customerContext.close();
    assert.deepEqual(
      localApi,
      [],
      "Static cPanel must never call a local Next API",
    );
    assert.deepEqual(errors, [], "Browser runtime errors");
    console.log(
      "PASS static cPanel: all admin/public views, real authentication, live price without rebuilding, new products, customer orders, mobile, no Node APIs/private artifacts.",
    );
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
