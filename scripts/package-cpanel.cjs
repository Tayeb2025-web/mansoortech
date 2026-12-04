const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { verifyCpanel } = require("./verify-cpanel.cjs");
const { verifySeo } = require("./verify-seo.cjs");
const root = path.resolve(__dirname, "..");
const stage = path.join(root, "test-results", "cpanel-supabase-build");
const out = path.join(root, "out");
async function generated(dir) {
  if (![stage, out].includes(dir) || !dir.startsWith(root + path.sep))
    throw new Error("Unsafe generated path");
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(dir, { recursive: true });
}
async function main() {
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
  for (const line of (
    await fs.readFile(path.join(root, ".env.local"), "utf8")
  ).split(/\r?\n/)) {
    const m = /^(NEXT_PUBLIC_[A-Z_]+)=(.*)$/.exec(line);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  if (
    !env.NEXT_PUBLIC_SUPABASE_URL ||
    !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )
    throw new Error("Supabase configuration missing");
  await generated(stage);
  for (const dir of ["src", "public"])
    await fs.cp(path.join(root, dir), path.join(stage, dir), {
      recursive: true,
    });
  for (const file of [
    "package.json",
    "postcss.config.mjs",
    "tailwind.config.ts",
    ".eslintrc.json",
    "next-env.d.ts",
  ])
    await fs.copyFile(path.join(root, file), path.join(stage, file));
  const config = JSON.parse(
    await fs.readFile(path.join(root, "tsconfig.json"), "utf8"),
  );
  config.include = [
    "next-env.d.ts",
    "src/**/*.ts",
    "src/**/*.tsx",
    ".next/types/**/*.ts",
  ];
  config.exclude = ["node_modules"];
  await fs.writeFile(
    path.join(stage, "tsconfig.json"),
    JSON.stringify(config, null, 2),
  );
  await fs.symlink(
    path.join(root, "node_modules"),
    path.join(stage, "node_modules"),
    "junction",
  );
  await fs.writeFile(
    path.join(stage, "next.config.mjs"),
    'export default {output:"export",trailingSlash:true,poweredByHeader:false,images:{unoptimized:true}};\n',
  );
  // The production site needs no Next API server. All runtime calls go to Edge.
  const api = path.resolve(stage, "src/app/api");
  if (!api.startsWith(stage + path.sep)) throw new Error("Unsafe API path");
  await fs.rm(api, { recursive: true, force: true });
  delete env.NEXT_DIST_DIR;
  await new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [path.join(root, "node_modules/next/dist/bin/next"), "build"],
      { cwd: stage, env, stdio: "inherit", windowsHide: true },
    );
    child.on("error", reject);
    child.on("exit", (code) =>
      code === 0
        ? resolve()
        : reject(new Error("Static export failed: " + code)),
    );
  });
  await generated(out);
  await fs.cp(path.join(stage, "out"), out, { recursive: true });
  await fs.cp(path.join(root, "deployment/cpanel"), out, { recursive: true });
  console.log(
    "Verified admin package:",
    await verifyCpanel(root, out, path.join(stage, ".next")),
  );
  console.log("Verified SEO:", await verifySeo(out));
  for (const forbidden of [
    ".env",
    ".data",
    "api",
    "node_modules",
    "package.json",
  ])
    if (
      await fs.stat(path.join(out, forbidden)).then(
        () => true,
        () => false,
      )
    )
      throw new Error("Private artifact in export: " + forbidden);
  if (process.platform === "win32") {
    const zip = path.join(root, "mansoortech-cpanel.zip");
    await new Promise((resolve, reject) => {
      const command =
        '$ErrorActionPreference="Stop"; Add-Type -AssemblyName System.IO.Compression.FileSystem, System.IO.Compression; [System.IO.File]::Delete($env:CPANEL_ARCHIVE); $taskZipRoot=[System.IO.Path]::GetFullPath($env:CPANEL_OUTPUT).TrimEnd([System.IO.Path]::DirectorySeparatorChar)+[System.IO.Path]::DirectorySeparatorChar; $taskZipArchive=[System.IO.Compression.ZipFile]::Open($env:CPANEL_ARCHIVE,[System.IO.Compression.ZipArchiveMode]::Create); try { Get-ChildItem -LiteralPath $env:CPANEL_OUTPUT -Recurse -File -Force | ForEach-Object { $taskZipEntry=$_.FullName.Substring($taskZipRoot.Length).Replace([System.IO.Path]::DirectorySeparatorChar,[char]47); [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($taskZipArchive,$_.FullName,$taskZipEntry,[System.IO.Compression.CompressionLevel]::Optimal) | Out-Null } } finally { $taskZipArchive.Dispose() }';
      const child = spawn(
        "powershell.exe",
        ["-NoProfile", "-NonInteractive", "-Command", command],
        {
          env: { ...process.env, CPANEL_OUTPUT: out, CPANEL_ARCHIVE: zip },
          stdio: "inherit",
          windowsHide: true,
        },
      );
      child.on("error", reject);
      child.on("exit", (code) =>
        code === 0 ? resolve() : reject(new Error("ZIP failed")),
      );
    });
    console.log("Upload archive: " + zip);
  }
  console.log("Supabase-connected cPanel static site: " + out);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
