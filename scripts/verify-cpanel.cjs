const fs = require("node:fs/promises");
const path = require("node:path");

async function verifyCpanel(root, out, build) {
  const required = [
    "adminpanel/index.html",
    "adminpanel/index.txt",
    "adminpanel/login/index.html",
    "adminpanel/setup/index.html",
  ];
  for (const file of required) await fs.access(path.join(out, file));
  const manifest = JSON.parse(
    await fs.readFile(path.join(build, "react-loadable-manifest.json"), "utf8"),
  );
  const assets = new Set();
  for (const module of [
    "dashboard",
    "products",
    "inventory",
    "entities",
    "orders",
    "packing-labels",
    "system",
  ]) {
    const entry = Object.entries(manifest).find(
      ([key]) => key.includes("admin") && key.endsWith(" -> ./" + module),
    );
    if (!entry || !entry[1].files.length)
      throw new Error("Admin module missing: " + module);
    for (const file of entry[1].files) assets.add("_next/" + file);
  }
  for (const file of required.filter((file) => file.endsWith(".html"))) {
    const html = await fs.readFile(path.join(out, file), "utf8");
    for (const match of html.matchAll(
      /(?:src|href)="\/(\_next\/[^"?]+)(?:\?[^"]*)?"/g,
    ))
      assets.add(decodeURIComponent(match[1]));
  }
  for (const file of assets) {
    const target = path.resolve(out, file);
    if (!target.startsWith(path.resolve(out) + path.sep))
      throw new Error("Invalid asset path");
    await fs.access(target);
  }
  const config = await fs.readFile(
    path.join(root, "src/lib/admin-config.ts"),
    "utf8",
  );
  const nav = /export const navItems = \[([\s\S]*?)\] as const/.exec(config);
  if (!nav) throw new Error("Admin navigation configuration not found");
  const sections = Array.from(
    nav[1].matchAll(/\[\s*"([^"]+)",\s*"([^"]+)"/g),
    ([, view, label]) => ({
      view,
      label,
      url: "/adminpanel/?view=" + encodeURIComponent(view),
    }),
  );
  if (!sections.length) throw new Error("Admin sections missing");
  const inventory = {
    login: "/adminpanel/login/",
    setup: "/adminpanel/setup/",
    shell: "/adminpanel/",
    sections,
    assets: [...assets].sort(),
  };
  await fs.writeFile(
    path.join(out, "adminpanel/assets.json"),
    JSON.stringify(inventory, null, 2) + "\n",
  );
  const guide = [
    "پنل مدیریت منصورتک در این بسته قرار دارد.",
    "ورود: /adminpanel/login/",
    "صفحهٔ اصلی پنل: /adminpanel/",
    "راه‌اندازی: /adminpanel/setup/",
    "",
    "بخش‌های مدیریت از یک صفحهٔ مشترک بارگذاری می‌شوند؛ هر بخش با پارامتر view انتخاب می‌شود:",
    ...sections.map((section) => section.label + ": " + section.url),
    "",
    "فایل‌های اجرایی و ظاهر همهٔ بخش‌ها در پوشهٔ _next قرار دارند؛ آن پوشه را کامل همراه adminpanel بارگذاری کنید.",
    "فهرست مسیرها و فایل‌های بررسی‌شده در assets.json کنار این راهنما قرار دارد.",
    "ورود و خواندن/ذخیرهٔ اطلاعات با اتصال فعلی پروژه به Supabase انجام می‌شود. این بسته همچنان روی public_html و بدون Node.js اجرا می‌شود.",
    "فایل‌های دادهٔ خصوصی، رمزها و کلیدهای محرمانه در بسته قرار نمی‌گیرند.",
  ];
  await fs.writeFile(
    path.join(out, "adminpanel/README-PANEL.txt"),
    guide.join("\n") + "\n",
  );
  return {
    sections: sections.length,
    assets: assets.size,
    requiredPages: required.length,
  };
}

module.exports = { verifyCpanel };
if (require.main === module) {
  const root = path.resolve(__dirname, "..");
  verifyCpanel(
    root,
    path.join(root, "out"),
    path.join(root, "test-results/cpanel-supabase-build/.next"),
  )
    .then((result) => console.log("PASS cPanel admin package:", result))
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
