import { getSession, assertDemoRequest } from "@/lib/server/admin-auth";
import { apiError, json } from "@/lib/server/api-utils";
import { transact } from "@/lib/server/demo-store";
import { expireReservations, stateFor } from "@/lib/server/admin-engine";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    assertDemoRequest(request);
    const s = getSession();
    if (!s) return json({ error: "برای ادامه وارد پنل شوید." }, 401);
    return json(
      await transact((db) => {
        if (
          !db.entities.administrators.some(
            (p) => p.role === s.role && p.status === "active",
          )
        )
          throw new Error("نقش شما غیرفعال است.");
        expireReservations(db);
        return stateFor(db, s);
      }),
    );
  } catch (e) {
    return apiError(e);
  }
}
