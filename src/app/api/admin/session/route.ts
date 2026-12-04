import { z } from "zod";
import {
  assertDemoRequest,
  encodeSession,
  getSession,
  SESSION_COOKIE,
} from "@/lib/server/admin-auth";
import { apiError, json, readBody } from "@/lib/server/api-utils";
import { transact } from "@/lib/server/demo-store";
import type { Role, Session } from "@/types/admin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    assertDemoRequest(request);
    const { role } = z
      .object({
        role: z.enum([
          "admin",
          "manager",
          "inventory",
          "accountant",
          "support",
          "content",
          "analyst",
        ]),
      })
      .parse(await readBody(request));
    const session = await transact((db) => {
      const profile = db.entities.administrators.find(
        (p) => p.role === role && p.status === "active",
      );
      if (!profile) throw new Error("نقش نمونه غیرفعال است.");
      const session: Session = {
        role: role as Role,
        name: String(profile.name),
        expires: Date.now() + 8 * 3600000,
      };
      db.audit.unshift({
        id: `login-${Date.now()}`,
        actor: session.name,
        role,
        action: "ورود نمایشی",
        module: "session",
        record: role,
        before: "",
        after: "",
        at: new Date().toISOString(),
      });
      return session;
    });
    const response = json({ session });
    response.cookies.set(SESSION_COOKIE, encodeSession(session), {
      httpOnly: true,
      sameSite: "strict",
      secure: new URL(request.url).protocol === "https:",
      path: "/",
      maxAge: 8 * 3600,
    });
    return response;
  } catch (e) {
    return apiError(e);
  }
}
export async function GET() {
  return json({ session: getSession() });
}
export async function DELETE(request: Request) {
  try {
    assertDemoRequest(request);
    const response = json({ ok: true });
    response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
    return response;
  } catch (e) {
    return apiError(e);
  }
}
