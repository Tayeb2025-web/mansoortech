import type { AdminProduct, Database } from "@/types/admin";
import type { Product } from "./products";
export function availableStock(db: Database, p: AdminProduct) {
  if (p.category === "laptop")
    return db.devices.filter(
      (d) => d.productId === p.id && d.status === "ready",
    ).length;
  const reserved = db.orders
    .filter(
      (o) =>
        !["cancelled", "shipped", "delivered", "completed"].includes(o.status),
    )
    .reduce(
      (sum, o) =>
        sum +
        o.items
          .filter((i) => i.productId === p.id)
          .reduce((n, i) => n + i.quantity, 0),
      0,
    );
  return Math.max(0, p.stock - reserved);
}
export function publicProducts(db: Database): Product[] {
  return db.products
    .filter(
      (p) =>
        p.status === "published" &&
        db.entities.categories.some(
          (c) => c.code === p.category && c.status === "active",
        ) &&
        db.entities.brands.some(
          (b) => b.name === p.brand && b.status === "active",
        ),
    )
    .map((p) => ({
      id: p.id,
      brand: p.brand,
      name: p.name,
      category: p.category,
      use: p.use,
      price: p.price,
      oldPrice: p.oldPrice,
      cpu: p.cpu,
      gpu: p.gpu,
      ram: p.ram,
      storage: p.storage,
      screen: p.screen,
      resolution: p.resolution,
      condition: p.condition,
      image: p.image,
      badge: p.badge,
      description: p.description,
      gallery: p.gallery,
      modelId: p.modelId || p.id,
      available: availableStock(db, p) > 0,
      warranty: (() => {
        const w = db.entities.warranties.find(
          (w) => w.id === p.warrantyId && w.status === "active",
        );
        return w
          ? `${w.name} · ${w.days} روز · ${w.coverage} · ${w.exclusions}`
          : "شرایط گارانتی را پیش از خرید با فروشگاه تأیید کنید.";
      })(),
    }));
}
