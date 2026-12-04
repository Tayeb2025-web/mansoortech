const fs = require("node:fs/promises");
const path = require("node:path");
const http = require("node:http");
const root = path.resolve(__dirname, "../out");
const port = Number(process.env.PORT || 3010);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".txt": "text/plain",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const target = path.resolve(root, "." + decodeURIComponent(url.pathname));
      if (target !== root && !target.startsWith(root + path.sep)) {
        res.writeHead(403).end();
        return;
      }
      let stat;
      try {
        stat = await fs.stat(target);
      } catch {
        const product = /^\/products\/([a-z0-9-]+)\/?$/.exec(url.pathname);
        const admin = /^\/adminpanel\/(.+?)\/?$/.exec(url.pathname);
        if (product || admin) {
          res.writeHead(302, {
            Location: product
              ? "/product/?id=" + encodeURIComponent(product[1])
              : "/adminpanel/?view=" + encodeURIComponent(admin[1]),
          });
          res.end();
          return;
        }
        throw new Error("Missing file");
      }
      if (stat.isDirectory() && !url.pathname.endsWith("/")) {
        res.writeHead(301, { Location: url.pathname + "/" + url.search });
        res.end();
        return;
      }
      const file = stat.isDirectory()
        ? path.join(target, "index.html")
        : target;
      const bytes = await fs.readFile(file);
      const headers = {
        "Content-Type": mime[path.extname(file)] || "application/octet-stream",
        "Cache-Control": "no-store",
        "Accept-Ranges": "bytes",
      };
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
      if (range) {
        const start = Number(range[1]),
          end = Math.min(
            range[2] ? Number(range[2]) : bytes.length - 1,
            bytes.length - 1,
          );
        if (start > end) {
          res.writeHead(416).end();
          return;
        }
        res.writeHead(206, {
          ...headers,
          "Content-Range": `bytes ${start}-${end}/${bytes.length}`,
          "Content-Length": end - start + 1,
        });
        res.end(bytes.subarray(start, end + 1));
        return;
      }
      res.writeHead(200, { ...headers, "Content-Length": bytes.length });
      res.end(bytes);
    } catch {
      res.writeHead(404).end("Not found");
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log("Static Supabase preview: http://127.0.0.1:" + port),
  );
