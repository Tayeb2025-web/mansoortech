import type { Database } from "@/types/admin";
import { randomUUID } from "node:crypto";
export function expireReservations(db: Database) {
  const now = new Date().toISOString();
  db.orders
    .filter(
      (o) =>
        o.status === "new" &&
        !db.payments.some(
          (p) => p.orderId === o.id && p.status === "success",
        ) &&
        Date.now() - Date.parse(o.createdAt) >
          db.settings.reservationHours * 3600000,
    )
    .forEach((o) => {
      o.status = "cancelled";
      o.history.push({ status: "cancelled", at: now, actor: "انقضای رزرو" });
      o.items.forEach((i) => {
        db.devices
          .filter((d) => i.deviceIds.includes(d.id) && d.status === "reserved")
          .forEach((d) => {
            d.status = "ready";
            d.orderId = "";
          });
        db.movements.unshift({
          id: `expire-${randomUUID()}`,
          productId: i.productId,
          type: "آزادسازی رزرو منقضی",
          quantity: i.quantity,
          reference: o.id,
          actor: "سیستم",
          notes: "",
          at: now,
        });
      });
      db.payments
        .filter((p) => p.orderId === o.id && p.status === "pending")
        .forEach((p) => (p.status = "failed"));
      db.audit.unshift({
        id: `expire-${randomUUID()}`,
        actor: "سیستم",
        role: "system",
        action: "انقضای رزرو",
        module: "orders",
        record: o.id,
        before: JSON.stringify({ status: "new" }),
        after: JSON.stringify({ status: "cancelled" }),
        at: now,
      });
    });
}
