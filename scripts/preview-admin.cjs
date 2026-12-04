const { spawn } = require("node:child_process");
const path = require("node:path");
const child = spawn(
  process.execPath,
  [
    path.join(__dirname, "../node_modules/next/dist/bin/next"),
    "dev",
    "-H",
    "127.0.0.1",
    "-p",
    process.env.PORT || "3002",
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_DIST_DIR: process.env.NEXT_DIST_DIR || ".next-admin",
    },
    windowsHide: true,
  },
);
child.on("exit", (code) => {
  process.exitCode = code || 0;
});
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
