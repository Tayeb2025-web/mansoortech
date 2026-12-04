import { z } from "zod";
import { getSession, assertDemoRequest } from "@/lib/server/admin-auth";
import { apiError, json, readBody } from "@/lib/server/api-utils";
import { transact, resetDatabase } from "@/lib/server/demo-store";
import {
  execute,
  expireReservations,
  stateFor,
} from "@/lib/server/admin-engine";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    assertDemoRequest(request);
    const s = getSession();
    if (!s) return json({ error: "برای ادامه وارد پنل شوید." }, 401);
    const command = z
      .object({
        action: z.string().max(50),
        module: z.string().max(50).optional(),
        id: z.string().max(150).optional(),
        data: z.record(z.string(), z.unknown()).optional(),
        key: z.string().optional(),
      })
      .parse(await readBody(request));
    if (command.action === "reset") {
      if (s.role !== "admin" || command.data?.confirmation !== "RESET DEMO")
        return json({ error: "تأیید بازنشانی معتبر نیست." }, 403);
      await resetDatabase();
      return json(await transact((db) => stateFor(db, s)));
    }
    return json(
      await transact((db) => {
        if (
          !db.entities.administrators.some(
            (p) => p.role === s.role && p.status === "active",
          )
        )
          throw new Error("نقش غیرفعال است.");
        expireReservations(db);
        execute(db, command, s);
        return stateFor(db, s);
      }),
    );
  } catch (e) {
    return apiError(e);
  }
}
