const esbuild = require("esbuild");
const fs = require("node:fs/promises");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
(async () => {
  await esbuild.build({
    entryPoints: [
      path.join(root, "supabase/functions/mansoortech-api/source.ts"),
    ],
    outfile: path.join(root, "supabase/functions/mansoortech-api/index.ts"),
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2022",
    external: ["npm:*", "node:*"],
    tsconfig: path.join(root, "tsconfig.json"),
    plugins: [
      {
        name: "portable-server",
        setup(build) {
          build.onResolve({ filter: /^zod$/ }, () => ({
            path: "npm:zod@4.6.5",
            external: true,
          }));
          build.onLoad({ filter: /admin-engine\.ts$/ }, async (args) => ({
            contents: (await fs.readFile(args.path, "utf8"))
              .replace('import "server-only";', "")
              .replace("@/lib/product-repository", "@/lib/public-products"),
            loader: "ts",
          }));
        },
      },
    ],
  });
  console.log("Supabase Edge bundle created.");
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
