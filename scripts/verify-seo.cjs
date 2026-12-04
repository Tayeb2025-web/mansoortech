const fs = require("node:fs/promises");
const path = require("node:path");
const assert = require("node:assert/strict");
const { parse } = require("next/dist/compiled/node-html-parser");
const origin = "https://higgsrad.ir";

async function verifySeo(out) {
  const publicPaths = [
    "/",
    "/shop/",
    "/brands/",
    "/offers/",
    "/about/",
    "/contact/",
    "/support/",
    "/custom-build/",
  ];
  const privatePaths = [
    "/login/",
    "/register/",
    "/account/",
    "/cart/",
    "/checkout/",
    "/adminpanel/",
    "/adminpanel/login/",
    "/adminpanel/setup/",
    "/product/",
  ];
  const readPage = async (route) =>
    parse(await fs.readFile(path.join(out, route, "index.html"), "utf8"));
  const attr = (page, selector, name = "content") =>
    page.querySelector(selector)?.getAttribute(name);
  const sitemap = await fs.readFile(path.join(out, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(
    new Set(urls).size,
    urls.length,
    "Sitemap contains duplicate URLs",
  );
  for (const url of urls) {
    const u = new URL(url);
    assert.equal(u.origin, origin);
    assert.equal(u.search, "");
    assert(
      !privatePaths.some((p) => u.pathname === p),
      `Private page in sitemap: ${url}`,
    );
    assert.notEqual(u.pathname, "/products/test/");
    const page = await readPage(u.pathname);
    assert.equal(
      attr(page, 'link[rel="canonical"]', "href"),
      url,
      `Canonical mismatch: ${url}`,
    );
    assert(
      !/noindex/.test(attr(page, 'meta[name="robots"]') || ""),
      `Sitemap page is noindex: ${url}`,
    );
  }
  const titles = new Set(),
    descriptions = new Set();
  for (const route of publicPaths) {
    const page = await readPage(route);
    const title = page.querySelector("title")?.textContent;
    const description = attr(page, 'meta[name="description"]');
    assert(title && description, `Missing title/description: ${route}`);
    assert(!titles.has(title), `Duplicate page title: ${route}`);
    assert(
      !descriptions.has(description),
      `Duplicate page description: ${route}`,
    );
    titles.add(title);
    descriptions.add(description);
    assert.equal(attr(page, 'link[rel="canonical"]', "href"), origin + route);
    assert.equal(attr(page, 'meta[property="og:url"]'), origin + route);
    assert.equal(
      attr(page, 'meta[name="twitter:card"]'),
      "summary_large_image",
    );
    assert.match(attr(page, 'meta[property="og:image"]') || "", /^https:\/\//);
    assert.match(attr(page, 'meta[name="robots"]') || "", /^index, follow/);
    assert.equal(
      page.querySelectorAll("h1").length,
      1,
      `Expected one H1: ${route}`,
    );
    assert.equal(page.querySelector("html").getAttribute("lang"), "fa-AF");
  }
  for (const route of privatePaths) {
    const page = await readPage(route);
    assert.match(
      attr(page, 'meta[name="robots"]') || "",
      /noindex/,
      `Private page can be indexed: ${route}`,
    );
    assert(
      !/(^|,\s*)index(?:,|$)/.test(attr(page, 'meta[name="googlebot"]') || ""),
      `Inherited indexable Googlebot: ${route}`,
    );
  }
  const testPage = await readPage("/products/test/").catch(() => null);
  if (testPage) assert.match(attr(testPage, 'meta[name="robots"]'), /noindex/);
  const home = await readPage("/");
  const homeSchema = JSON.parse(
    home.querySelector('script[type="application/ld+json"]').textContent,
  );
  assert(homeSchema["@graph"].some((x) => x["@type"] === "WebSite"));
  assert(homeSchema["@graph"].some((x) => x["@type"] === "Organization"));
  assert(
    home.querySelectorAll('a[href^="/products/"]').length > 0,
    "Home has no crawlable initial product links",
  );
  const shop = await readPage("/shop/");
  assert(
    shop.querySelectorAll('a[href^="/products/"]').length > 0,
    "Shop initial HTML contains no products",
  );
  const productUrls = urls.filter((u) =>
    new URL(u).pathname.startsWith("/products/"),
  );
  assert(productUrls.length > 0, "Missing public products");
  for (const url of productUrls) {
    const page = await readPage(new URL(url).pathname);
    const schema = JSON.parse(
      page.querySelector('script[type="application/ld+json"]').textContent,
    );
    const product = schema["@graph"].find((x) => x["@type"] === "Product");
    assert(
      product && product.name && product.description && product.image.length,
    );
    assert.equal(product.url, url);
    assert.equal(
      page.querySelector("h1")?.textContent,
      product.name,
      `Product not in initial HTML: ${url}`,
    );
    assert(
      !product.offers && !product.aggregateRating,
      "Demo product should not claim real offers/ratings",
    );
    assert(schema["@graph"].some((x) => x["@type"] === "BreadcrumbList"));
    assert.match(
      page.querySelector("title").textContent,
      new RegExp(product.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    );
  }
  const robots = await fs.readFile(path.join(out, "robots.txt"), "utf8");
  assert(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
  assert(
    !/^Disallow:\s*\/\s*$/m.test(robots),
    "Entire site blocked by robots.txt",
  );
  await fs.access(path.join(out, "images/og-mansoortech.jpg"));
  await fs.access(path.join(out, "images/mansoortech-logo.png"));
  const notFound = parse(await fs.readFile(path.join(out, "404.html"), "utf8"));
  assert.match(attr(notFound, 'meta[name="robots"]') || "", /noindex/);
  return {
    publicPages: publicPaths.length,
    privatePages: privatePaths.length,
    indexedProducts: productUrls.length,
    sitemapUrls: urls.length,
  };
}

module.exports = { verifySeo };
if (require.main === module)
  verifySeo(path.resolve(__dirname, "../out"))
    .then((result) => console.log("PASS SEO export:", result))
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
