import { assertDemoRequest } from "@/lib/server/admin-auth";
import { apiError, json, readBody } from "@/lib/server/api-utils";
import { transact } from "@/lib/server/demo-store";
import { createOrder, expireReservations } from "@/lib/server/admin-engine";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    assertDemoRequest(request);
    const input = await readBody(request);
    const order = await transact((db) => {
      expireReservations(db);
      return createOrder(db, input, {
        role: "admin",
        name: "خرید نمایشی",
        expires: 0,
      });
    });
    return json({
      id: order.id,
      total: order.total,
      subtotal: order.subtotal,
      shipping: order.shipping,
      discount: order.discount,
      method: order.method,
      createdAt: order.createdAt,
      demo: true,
    });
  } catch (e) {
    return apiError(e);
  }
}
