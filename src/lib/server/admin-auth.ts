import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import type { Session } from "@/types/admin";
import { roleLabels } from "@/lib/admin-config";
export const SESSION_COOKIE = "mt-admin-demo";
function secret() {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET;
  const root =
    process.env.MANSOORTECH_DATA_DIR || path.join(process.cwd(), ".data");
  mkdirSync(root, { recursive: true });
  const file = path.join(root, "session-secret");
  if (!existsSync(file)) {
    try {
      writeFileSync(file, randomBytes(48).toString("hex"), { flag: "wx" });
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
  }
  return readFileSync(file, "utf8");
}
const sign = (text: string) =>
  createHmac("sha256", secret()).update(text).digest("hex");
export function encodeSession(session: Session) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}
export function getSession(): Session | null {
  if (process.env.MANSOORTECH_DEMO === "false") return null;
  const raw = cookies().get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const [payload, signature] = raw.split(".");
    const expected = sign(payload);
    if (
      signature?.length !== expected.length ||
      !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    )
      return null;
    const s = JSON.parse(
      Buffer.from(payload, "base64url").toString(),
    ) as Session;
    return s.expires > Date.now() && s.role in roleLabels ? s : null;
  } catch {
    return null;
  }
}
export function assertDemoRequest(request: Request) {
  const url = new URL(request.url);
  const host = (request.headers.get("host") || url.host).split(":")[0];
  if (
    process.env.MANSOORTECH_DEMO === "false" ||
    (!["localhost", "127.0.0.1", "["].includes(host) &&
      process.env.DEMO_ALLOW_REMOTE !== "true")
  )
    throw new Error("پنل آزمایشی فقط در اجرای محلی فعال است.");
  const origin = request.headers.get("origin");
  if (
    origin &&
    new URL(origin).host !== (request.headers.get("host") || url.host)
  )
    throw new Error("مبدأ درخواست معتبر نیست.");
}
