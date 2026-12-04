import { assertDemoRequest } from "@/lib/server/admin-auth";
import { apiError, json, readBody } from "@/lib/server/api-utils";
import { transact } from "@/lib/server/demo-store";
import { createRequest } from "@/lib/server/admin-engine";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    assertDemoRequest(request);
    const input = await readBody(request);
    const result = await transact((db) =>
      createRequest(db, input, {
        role: "admin",
        name: "فرم نمایشی",
        expires: 0,
      }),
    );
    return json({ id: result.id, demo: true });
  } catch (e) {
    return apiError(e);
  }
}
