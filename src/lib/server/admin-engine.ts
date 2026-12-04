import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { canRead, canWrite, modules, roleLabels } from "@/lib/admin-config";
import { availableStock } from "@/lib/product-repository";
import {
  checkoutSchema,
  deviceSchema,
  entitySchema,
  productSchema,
  requestSchema,
  settingsSchema,
} from "@/schemas/admin";
import type {
  AdminProduct,
  AdminState,
  Command,
  Database,
  Device,
  Entity,
  Order,
  OrderStatus,
  Session,
} from "@/types/admin";

const now = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`;
function need<T>(v: T | undefined | null, message = "رکورد پیدا نشد."): T {
  if (v === undefined || v === null) throw new Error(message);
  return v;
}
function audit(
  db: Database,
  s: Session,
  action: string,
  module: string,
  record: string,
  before: unknown,
  after: unknown,
) {
  db.audit.unshift({
    id: id("log"),
    actor: s.name,
    role: s.role,
    action,
    module,
    record,
    before: before === undefined ? "" : JSON.stringify(before),
    after: after === undefined ? "" : JSON.stringify(after),
    at: now(),
  });
}
function notice(db: Database, name: string, body: string, link: string) {
  db.entities.notifications.unshift({
    id: id("notice"),
    name,
    body,
    link,
    status: "unread",
    updatedAt: now(),
  });
}
function move(
  db: Database,
  s: Session,
  productId: string,
  type: string,
  quantity: number,
  reference: string,
  notes = "",
) {
  db.movements.unshift({
    id: id("stock"),
    productId,
    type,
    quantity,
    reference,
    notes,
    actor: s.name,
    at: now(),
  });
}
export function addStock(
  db: Database,
  p: AdminProduct,
  quantity: number,
  cost = p.cost,
) {
  if (p.category === "accessory") p.stock += quantity;
  else
    for (let n = 0; n < quantity; n++)
      db.devices.push({
        id: id("device"),
        productId: p.id,
        serial: `DEMO-${randomUUID().slice(0, 12).toUpperCase()}`,
        status: "testing",
        grade: "A",
        battery: 0,
        cycles: 0,
        warehouse: "warehouse-main",
        checks: "",
        notes:
          "پس از ورود، سریال و گزارش تست واقعی دستگاه نمونه را تکمیل کنید.",
        cost,
        orderId: "",
        updatedAt: now(),
      });
}
export { expireReservations } from "./reservation-expiry";
export function createOrder(
  db: Database,
  input: unknown,
  actor: Session,
): Order {
  const data = checkoutSchema.parse(input);
  const existing = db.orders.find((o) => o.key === data.key);
  const requestHash = createHash("sha256")
    .update(JSON.stringify(data))
    .digest("hex");
  if (existing) {
    if (existing.requestHash && existing.requestHash !== requestHash)
      throw new Error("کلید درخواست قبلاً برای اطلاعات دیگری استفاده شده است.");
    return existing;
  }
  if (new Set(data.items.map((i) => i.id)).size !== data.items.length)
    throw new Error("ردیف محصول تکراری است.");
  const orderId = `MT-${Date.now().toString().slice(-8)}-${randomUUID().slice(0, 4)}`;
  const items = data.items.map((i) => {
    const p = need(
      db.products.find((p) => p.id === i.id && p.status === "published"),
      "محصول قابل خرید نیست.",
    );
    if (
      !db.entities.categories.some(
        (c) => c.code === p.category && c.status === "active",
      )
    )
      throw new Error("دسته محصول غیرفعال است.");
    if (availableStock(db, p) < i.quantity)
      throw new Error(`موجودی ${p.name} کافی نیست.`);
    const devices = db.devices
      .filter((d) => d.productId === p.id && d.status === "ready")
      .slice(0, p.category === "laptop" ? i.quantity : 0);
    const policy = db.entities.warranties.find((w) => w.id === p.warrantyId);
    return {
      productId: p.id,
      name: p.name,
      sku: p.sku,
      quantity: i.quantity,
      price: p.price,
      cost: devices.length
        ? Math.round(
            devices.reduce((sum, d) => sum + d.cost, 0) / devices.length,
          )
        : p.cost,
      condition: p.condition,
      specs: `${p.cpu} / ${p.gpu} / ${p.ram}GB RAM / ${p.storage}GB SSD`,
      image: p.image,
      deviceIds: devices.map((d) => d.id),
      serials: devices.map((d) => d.serial),
      costTotal: devices.length
        ? devices.reduce((sum, d) => sum + d.cost, 0)
        : p.cost * i.quantity,
      warranty:
        policy?.status === "active"
          ? `${policy.name} · ${policy.days} روز · ${policy.coverage} · ${policy.exclusions}`
          : "شرایط و مدت گارانتی نیازمند تأیید است.",
    };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  let discount = 0;
  const offer = data.code
    ? db.entities.discounts.find(
        (d) =>
          String(d.code).toLowerCase() === data.code?.toLowerCase() &&
          d.status === "active",
      )
    : undefined;
  if (data.code) {
    if (
      !offer ||
      new Date(`${offer.endDate}T23:59:59+04:30`).getTime() < Date.now() ||
      Number(offer.used || 0) >= Number(offer.limit) ||
      subtotal < Number(offer.minimum)
    )
      throw new Error("کد تخفیف معتبر یا قابل استفاده نیست.");
    discount = Math.min(
      Math.round((subtotal * Number(offer.percent)) / 100),
      Number(offer.maxAmount),
    );
    if (
      subtotal - discount <
      items.reduce((s, i) => s + (i.costTotal ?? i.cost * i.quantity), 0)
    )
      throw new Error("این تخفیف از حد مجاز قیمت عبور می‌کند.");
  }
  let customer = db.entities.customers.find((c) => c.phone === data.phone);
  if (!customer) {
    customer = {
      id: id("customer"),
      name: data.name,
      phone: data.phone,
      city: data.city,
      address: data.address,
      status: "active",
      notes: "ثبت از سفارش نمایشی",
      updatedAt: now(),
    };
    db.entities.customers.push(customer);
  }
  const order: Order = {
    id: orderId,
    customerId: customer.id,
    name: data.name,
    phone: data.phone,
    city: data.city,
    address: data.address,
    method: data.method,
    items,
    subtotal,
    shipping: db.settings.shipping,
    discount,
    total: subtotal + db.settings.shipping - discount,
    status: "new",
    notes: "سفارش آزمایشی؛ پرداخت واقعی انجام نشده است.",
    createdAt: now(),
    key: data.key,
    requestHash,
    history: [{ status: "new", at: now(), actor: actor.name }],
  };
  items.forEach((i) => {
    db.devices
      .filter((d) => i.deviceIds.includes(d.id))
      .forEach((d) => {
        d.status = "reserved";
        d.orderId = orderId;
      });
    move(db, actor, i.productId, "رزرو سفارش", i.quantity, orderId);
  });
  if (offer) offer.used = Number(offer.used || 0) + 1;
  db.orders.unshift(order);
  db.payments.unshift({
    id: id("payment"),
    orderId,
    amount: order.total,
    method: data.method,
    status: "pending",
    reference: "",
    createdAt: now(),
  });
  db.invoices.unshift({
    id: id("INV"),
    orderId,
    order: structuredClone(order),
    storeName: db.settings.storeName,
    contact: db.settings.contact,
    createdAt: now(),
  });
  audit(db, actor, "ثبت سفارش و رزرو", "orders", orderId, undefined, {
    total: order.total,
    items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
  });
  notice(
    db,
    "سفارش جدید",
    `${orderId} · ${order.total} افغانی`,
    `/adminpanel/orders/${orderId}`,
  );
  return order;
}
export function createRequest(db: Database, input: unknown, actor: Session) {
  const data = requestSchema.parse(input);
  const existing = db.entities.requests.find((r) => r.key === data.key);
  if (existing) return existing;
  const request: Entity = {
    ...data,
    id: id("request"),
    status: "new",
    assignee: "",
    quote: 0,
    notes: "",
    updatedAt: now(),
  };
  db.entities.requests.unshift(request);
  notice(
    db,
    "درخواست جدید مشاوره",
    `${data.use} · بودجه ${data.budget} افغانی`,
    `/adminpanel/requests/${request.id}`,
  );
  audit(db, actor, "ثبت درخواست", "requests", request.id, undefined, {
    type: request.type,
    budget: request.budget,
  });
  return request;
}
const transitions: Record<OrderStatus, OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: ["completed"],
  completed: [],
  cancelled: [],
};
export function orderTransitions(status: OrderStatus) {
  return transitions[status];
}
export function execute(db: Database, command: Command, actor: Session) {
  const { action, id: recordId, data = {} } = command;
  const actions: Record<string, string> = {
    supplierPayment: "purchases",
    stocktake: "inventory",
    createOrder: "orders",
    convertRequest: "requests",
    product: "products",
    device: "inventory",
    stock: "inventory",
    order: "orders",
    orderNotes: "orders",
    payment: "payments",
    refund: "payments",
    receiveReturn: "returns",
    receivePurchase: "purchases",
    settings: "settings",
    entity: command.module || "",
    archive: command.module || "",
    bulkArchive: command.module || "",
    markRead: "notifications",
  };
  const moduleKey = actions[action];
  if (!moduleKey || !canWrite(actor.role, moduleKey))
    throw new Error("دسترسی لازم برای این عملیات را ندارید.");
  if (action === "supplierPayment") {
    const input = z
      .object({
        purchaseId: z.string(),
        amount: z.number().int().min(1),
        reference: z.string().min(3).max(150),
        key: z.string().min(16).max(100),
      })
      .parse(data);
    const purchase = need(
      db.entities.purchases.find(
        (p) => p.id === input.purchaseId && p.status !== "cancelled",
      ),
    );
    if (!db.entities["supplier-payments"])
      db.entities["supplier-payments"] = [];
    if (db.entities["supplier-payments"].some((p) => p.key === input.key))
      return true;
    const paid = Number(purchase.paid);
    if (paid + input.amount > Number(purchase.amount))
      throw new Error("پرداخت از مانده خرید بیشتر است.");
    purchase.paid = paid + input.amount;
    purchase.updatedAt = now();
    const payment: Entity = {
      id: id("supplier-payment"),
      purchaseId: purchase.id,
      supplierId: String(purchase.supplierId),
      amount: input.amount,
      reference: input.reference,
      key: input.key,
      updatedAt: now(),
    };
    db.entities["supplier-payments"].unshift(payment);
    audit(
      db,
      actor,
      "پرداخت تأمین‌کننده",
      "purchases",
      purchase.id,
      { paid },
      { paid: purchase.paid, reference: input.reference },
    );
    return payment;
  }
  if (action === "stocktake") {
    const input = z
      .object({
        productId: z.string(),
        expected: z.number().int().min(0),
        counted: z.number().int().min(0).max(1000),
        notes: z.string().min(3).max(1000),
        key: z.string().min(16),
      })
      .parse(data);
    const p = need(
      db.products.find(
        (p) => p.id === input.productId && p.category === "accessory",
      ),
      "برای لپ‌تاپ، سریال‌ها را تطبیق دهید.",
    );
    if (db.movements.some((m) => m.reference === input.key)) return true;
    const expected = availableStock(db, p);
    if (input.expected !== expected)
      throw new Error(
        "موجودی از زمان شمارش تغییر کرده است؛ دوباره بررسی کنید.",
      );
    const delta = input.counted - expected;
    p.stock += delta;
    move(db, actor, p.id, "انبارگردانی", delta, input.key, input.notes);
    audit(
      db,
      actor,
      "اصلاح انبارگردانی",
      "inventory",
      p.id,
      { expected },
      { counted: input.counted, notes: input.notes },
    );
    return p;
  }
  if (action === "createOrder") return createOrder(db, data, actor);
  if (action === "convertRequest") {
    const input = z
      .object({
        requestId: z.string(),
        productId: z.string(),
        city: z.string(),
        address: z.string(),
        key: z.string().min(16),
      })
      .parse(data);
    const r = need(db.entities.requests.find((r) => r.id === input.requestId));
    if (r.orderId) return need(db.orders.find((o) => o.id === r.orderId));
    if (!["quoted", "accepted"].includes(String(r.status)))
      throw new Error("ابتدا نتیجه بررسی و پیشنهاد را ثبت کنید.");
    const o = createOrder(
      db,
      {
        name: r.name,
        phone: r.phone,
        city: input.city,
        address: input.address,
        method: "cash",
        items: [{ id: input.productId, quantity: 1 }],
        key: input.key,
      },
      actor,
    );
    r.orderId = o.id;
    r.status = "accepted";
    audit(db, actor, "تبدیل درخواست به سفارش", "requests", r.id, undefined, {
      orderId: o.id,
    });
    return o;
  }
  if (action === "bulkArchive") {
    const ids = z.array(z.string()).min(1).max(100).parse(data.ids);
    ids.forEach((record) =>
      execute(db, { action: "archive", module: moduleKey, id: record }, actor),
    );
    return true;
  }
  if (action === "product") {
    const input = productSchema.parse(data);
    const old = db.products.find((p) => p.id === recordId);
    if (recordId && !old) throw new Error("محصول پیدا نشد.");
    if (old && input.id !== old.id)
      throw new Error("شناسه محصول قابل تغییر نیست.");
    if (
      db.products.some(
        (p) =>
          p.id !== old?.id &&
          (p.id === input.id ||
            p.sku.toLowerCase() === input.sku.toLowerCase()),
      )
    )
      throw new Error("شناسه یا SKU تکراری است.");
    if (old && input.category !== old.category)
      throw new Error("نوع کالا پس از ایجاد قابل تغییر نیست.");
    if (
      !db.entities.brands.some(
        (b) => b.name === input.brand && b.status === "active",
      )
    )
      throw new Error("برند فعال انتخاب کنید.");
    if (
      input.warrantyId &&
      !db.entities.warranties.some((w) => w.id === input.warrantyId)
    )
      throw new Error("سیاست گارانتی معتبر نیست.");
    const p: AdminProduct = {
      ...input,
      oldPrice: input.oldPrice || undefined,
      available: false,
      stock: old ? old.stock : 0,
      updatedAt: now(),
    };
    if (old) db.products[db.products.indexOf(old)] = p;
    else {
      db.products.unshift(p);
      addStock(db, p, input.stock);
    }
    audit(
      db,
      actor,
      old ? "ویرایش محصول" : "ایجاد محصول",
      moduleKey,
      p.id,
      old,
      p,
    );
    return p;
  }
  if (action === "device") {
    const input = deviceSchema.parse(data);
    if (input.status === "ready" && input.checks.trim().length < 3)
      throw new Error("گزارش تست را قبل از آماده فروش شدن ثبت کنید.");
    const old = db.devices.find((d) => d.id === recordId);
    if (recordId && !old) throw new Error("دستگاه پیدا نشد.");
    if (old && ["reserved", "sold"].includes(old.status))
      throw new Error(
        "دستگاه تخصیص‌یافته را از جریان سفارش یا مرجوعی تغییر دهید.",
      );
    if (old && input.productId !== old.productId)
      throw new Error("محصول دستگاه قابل تغییر نیست.");
    need(
      db.products.find(
        (p) => p.id === input.productId && p.category === "laptop",
      ),
      "لپ‌تاپ معتبر انتخاب کنید.",
    );
    need(
      db.entities.warehouses.find(
        (w) => w.id === input.warehouse && w.status === "active",
      ),
      "انبار فعال انتخاب کنید.",
    );
    if (
      db.devices.some(
        (d) =>
          d.id !== old?.id &&
          d.serial.toLowerCase() === input.serial.toLowerCase(),
      )
    )
      throw new Error("سریال تکراری است.");
    const device: Device = {
      ...input,
      id: old?.id || id("device"),
      orderId: "",
      updatedAt: now(),
    };
    if (old) {
      db.devices[db.devices.indexOf(old)] = device;
      if (old.warehouse !== device.warehouse)
        move(
          db,
          actor,
          device.productId,
          "انتقال انبار",
          1,
          device.id,
          `${old.warehouse} → ${device.warehouse}`,
        );
    } else {
      db.devices.unshift(device);
      move(db, actor, input.productId, "ورود دستگاه", 1, device.id);
    }
    audit(db, actor, "ثبت بررسی دستگاه", moduleKey, device.id, old, device);
    return device;
  }
  if (action === "stock") {
    const input = z
      .object({
        productId: z.string(),
        quantity: z
          .number()
          .int()
          .min(-1000)
          .max(1000)
          .refine((v) => v !== 0),
        notes: z.string().min(3).max(1000),
      })
      .parse(data);
    const p = need(db.products.find((p) => p.id === input.productId));
    const before = availableStock(db, p);
    if (input.quantity < 0 && before < -input.quantity)
      throw new Error("موجودی کافی نیست.");
    if (input.quantity > 0) addStock(db, p, input.quantity);
    else if (p.category === "accessory") p.stock += input.quantity;
    else
      db.devices
        .filter((d) => d.productId === p.id && d.status === "ready")
        .slice(0, -input.quantity)
        .forEach((d) => (d.status = "damaged"));
    move(db, actor, p.id, "تعدیل موجودی", input.quantity, p.id, input.notes);
    audit(
      db,
      actor,
      "تعدیل موجودی",
      moduleKey,
      p.id,
      { stock: before },
      { delta: input.quantity, notes: input.notes },
    );
    return p;
  }
  if (action === "order" || action === "orderNotes") {
    const order = need(db.orders.find((o) => o.id === recordId));
    const before = structuredClone(order);
    if (action === "orderNotes")
      order.notes = z.string().max(3000).parse(data.notes);
    else {
      const next = z
        .enum([
          "new",
          "confirmed",
          "preparing",
          "ready",
          "shipped",
          "delivered",
          "completed",
          "cancelled",
        ])
        .parse(data.status);
      if (!transitions[order.status].includes(next))
        throw new Error("این انتقال وضعیت مجاز نیست.");
      if (
        next === "completed" &&
        db.payments
          .filter((p) => p.orderId === order.id && p.status === "success")
          .reduce((s, p) => s + p.amount, 0) < order.total
      )
        throw new Error("برای تکمیل سفارش، وصول کامل وجه را ثبت کنید.");
      if (
        next === "cancelled" &&
        db.payments.some(
          (p) => p.orderId === order.id && p.status === "success",
        )
      )
        throw new Error(
          "سفارش پرداخت‌شده نیازمند پرونده مرجوعی و بازپرداخت است.",
        );
      if (
        next === "shipped" &&
        order.method === "hesabpay" &&
        !db.payments.some(
          (p) => p.orderId === order.id && p.status === "success",
        )
      )
        throw new Error("قبل از ارسال، پرداخت حساب‌پی نمایشی را تأیید کنید.");
      if (next === "cancelled" || next === "shipped")
        order.items.forEach((i) => {
          const p = need(db.products.find((p) => p.id === i.productId));
          if (next === "shipped" && p.category === "accessory") {
            if (p.stock < i.quantity) throw new Error("موجودی کافی نیست.");
            p.stock -= i.quantity;
          }
          db.devices
            .filter((d) => i.deviceIds.includes(d.id))
            .forEach((d) => {
              d.status = next === "cancelled" ? "ready" : "sold";
              if (next === "cancelled") d.orderId = "";
            });
          move(
            db,
            actor,
            p.id,
            next === "cancelled" ? "آزادسازی رزرو" : "خروج فروش",
            i.quantity,
            order.id,
          );
        });
      if (next === "cancelled")
        db.payments
          .filter((p) => p.orderId === order.id && p.status === "pending")
          .forEach((p) => (p.status = "failed"));
      order.status = next;
      order.history.push({ status: next, at: now(), actor: actor.name });
    }
    audit(
      db,
      actor,
      "تغییر سفارش",
      moduleKey,
      order.id,
      { status: before.status, notes: before.notes },
      { status: order.status, notes: order.notes },
    );
    return order;
  }
  if (action === "payment") {
    const payment = need(db.payments.find((p) => p.id === recordId));
    if (payment.status !== "pending")
      throw new Error("این پرداخت قبلاً بررسی شده است.");
    const order = need(db.orders.find((o) => o.id === payment.orderId));
    if (order.status === "cancelled") throw new Error("سفارش لغو شده است.");
    const input = z
      .object({
        status: z.enum(["success", "failed"]),
        reference: z.string().min(3).max(150),
      })
      .parse(data);
    const before = structuredClone(payment);
    payment.status = input.status;
    payment.reference = input.reference;
    audit(
      db,
      actor,
      "بررسی پرداخت نمایشی",
      moduleKey,
      payment.id,
      before,
      payment,
    );
    return payment;
  }
  if (action === "refund") {
    const input = z
      .object({
        paymentId: z.string(),
        returnId: z.string(),
        amount: z.number().int().min(1),
        reason: z.string().min(3).max(1000),
        key: z.string().min(16).max(100),
      })
      .parse(data);
    const keyId = `refund-${input.key}`;
    if (db.refunds.some((r) => r.id === keyId))
      return db.refunds.find((r) => r.id === keyId);
    const p = need(
      db.payments.find(
        (p) => p.id === input.paymentId && p.status === "success",
      ),
    );
    const ret = need(
      db.entities.returns.find(
        (r) =>
          r.id === input.returnId &&
          r.orderId === p.orderId &&
          ["received", "closed"].includes(String(r.status)),
      ),
      "مرجوعی دریافت‌شده مرتبط انتخاب کنید.",
    );
    const spent = db.refunds
      .filter((r) => r.paymentId === p.id)
      .reduce((s, r) => s + r.amount, 0);
    if (spent + input.amount > p.amount)
      throw new Error("بازپرداخت از وجه وصول‌شده بیشتر است.");
    const refund = {
      id: keyId,
      paymentId: p.id,
      orderId: p.orderId,
      returnId: ret.id,
      amount: input.amount,
      reason: input.reason,
      createdAt: now(),
    };
    db.refunds.unshift(refund);
    audit(
      db,
      actor,
      "بازپرداخت نمایشی",
      moduleKey,
      refund.id,
      undefined,
      refund,
    );
    return refund;
  }
  if (action === "receiveReturn") {
    const ret = need(db.entities.returns.find((r) => r.id === recordId));
    if (ret.status !== "approved")
      throw new Error("ابتدا مرجوعی را تأیید کنید.");
    if (String(ret.notes).trim().length < 3)
      throw new Error("نتیجه بررسی و تطبیق سریال را ثبت کنید.");
    const o = need(db.orders.find((o) => o.id === ret.orderId));
    if (!["shipped", "delivered", "completed"].includes(o.status))
      throw new Error("سفارش هنوز تحویل جریان ارسال نشده است.");
    if (
      db.entities.returns.some(
        (r) =>
          r.id !== ret.id &&
          r.orderId === o.id &&
          ["received", "closed"].includes(String(r.status)),
      )
    )
      throw new Error("کالای این سفارش قبلاً دریافت شده است.");
    o.items.forEach((i) => {
      const p = need(db.products.find((p) => p.id === i.productId));
      if (p.category === "accessory") p.stock += i.quantity;
      db.devices
        .filter((d) => i.deviceIds.includes(d.id))
        .forEach((d) => {
          if (d.status !== "sold")
            throw new Error("وضعیت دستگاه با مرجوعی سازگار نیست.");
          d.status = "testing";
          d.orderId = "";
        });
      move(
        db,
        actor,
        p.id,
        "ورود مرجوعی؛ نیازمند تست",
        i.quantity,
        o.id,
        String(ret.notes),
      );
    });
    ret.status = "received";
    ret.updatedAt = now();
    audit(db, actor, "دریافت مرجوعی", moduleKey, ret.id, undefined, {
      orderId: o.id,
    });
    return ret;
  }
  if (action === "receivePurchase") {
    const purchase = need(db.entities.purchases.find((p) => p.id === recordId));
    if (purchase.status !== "new")
      throw new Error("خرید قبلاً دریافت یا لغو شده است.");
    const p = need(db.products.find((p) => p.id === purchase.productId));
    addStock(
      db,
      p,
      Number(purchase.quantity),
      Math.round(Number(purchase.amount) / Number(purchase.quantity)),
    );
    purchase.status = "received";
    purchase.updatedAt = now();
    move(db, actor, p.id, "ورود خرید", Number(purchase.quantity), purchase.id);
    audit(
      db,
      actor,
      "دریافت خرید",
      moduleKey,
      purchase.id,
      undefined,
      purchase,
    );
    return purchase;
  }
  if (action === "settings") {
    const next = settingsSchema.parse(data);
    const old = db.settings;
    db.settings = next;
    audit(db, actor, "تغییر تنظیمات", moduleKey, "settings", old, next);
    return next;
  }
  if (action === "markRead") {
    db.entities.notifications.forEach((n) => (n.status = "read"));
    audit(db, actor, "خواندن اعلان‌ها", moduleKey, "all", undefined, undefined);
    return true;
  }
  if (action === "entity") {
    const config = need(modules[moduleKey]);
    const old = db.entities[moduleKey]?.find((e) => e.id === recordId);
    if (recordId && !old) throw new Error("رکورد پیدا نشد.");
    if (!old && !config.create) throw new Error("ایجاد در این بخش مجاز نیست.");
    const value = entitySchema(moduleKey).parse(data) as Record<
      string,
      string | number | boolean
    >;
    if (moduleKey === "administrators") {
      if (
        old?.role === "admin" &&
        (value.status !== "active" || value.role !== "admin") &&
        db.entities.administrators.filter(
          (p) => p.role === "admin" && p.status === "active",
        ).length <= 1
      )
        throw new Error("حداقل یک مدیر کل فعال باید باقی بماند.");
    }
    if (
      old &&
      ["returns", "service-cases"].includes(moduleKey) &&
      old.orderId !== value.orderId
    )
      throw new Error("سفارش پرونده پس از ثبت قابل تغییر نیست.");
    config.fields
      .filter((f) => f.readonly)
      .forEach((f) => {
        if (old && value[f.key] !== old[f.key])
          throw new Error("کد ثابت قابل تغییر نیست.");
      });
    if (
      moduleKey === "brands" &&
      db.entities.brands.some(
        (b) =>
          b.id !== old?.id &&
          String(b.name).toLowerCase() === String(value.name).toLowerCase(),
      )
    )
      throw new Error("نام برند تکراری است.");
    if (
      moduleKey === "discounts" &&
      db.entities.discounts.some(
        (d) =>
          d.id !== old?.id &&
          String(d.code).toLowerCase() === String(value.code).toLowerCase(),
      )
    )
      throw new Error("کد تخفیف تکراری است.");
    if (
      moduleKey === "customers" &&
      db.entities.customers.some(
        (c) => c.id !== old?.id && c.phone === value.phone,
      )
    )
      throw new Error("شماره تماس مشتری تکراری است.");
    if (moduleKey === "purchases") {
      need(
        db.entities.suppliers.find((s) => s.id === value.supplierId),
        "تأمین‌کننده معتبر انتخاب کنید.",
      );
      need(
        db.products.find((p) => p.id === value.productId),
        "محصول معتبر انتخاب کنید.",
      );
      if (
        Number(value.quantity) < 1 ||
        Number(value.amount) < 1 ||
        Number(value.paid) > Number(value.amount)
      )
        throw new Error("تعداد و مبالغ خرید معتبر نیستند.");
      if (old?.status === "received")
        throw new Error("خرید دریافت‌شده قابل ویرایش نیست.");
      if (value.status === "received")
        throw new Error("از دکمه دریافت کالا استفاده کنید.");
    }
    if (["returns", "service-cases"].includes(moduleKey))
      need(
        db.orders.find((o) => o.id === value.orderId),
        "سفارش مرتبط معتبر نیست.",
      );
    if (moduleKey === "service-cases") {
      const o = need(db.orders.find((o) => o.id === value.orderId));
      if (
        !o.items.some((i) =>
          i.deviceIds.some((deviceId) =>
            db.devices.some(
              (d) => d.id === deviceId && d.serial === value.serial,
            ),
          ),
        )
      )
        throw new Error("سریال متعلق به سفارش نیست.");
    }
    if (moduleKey === "returns") {
      if (
        old &&
        ((old.status === "closed" && value.status !== "closed") ||
          (old.status === "received" &&
            !["received", "closed"].includes(String(value.status))))
      )
        throw new Error("مرجوعی دریافت‌شده قابل برگشت به مرحله قبل نیست.");
      if (value.status === "received" && old?.status !== "received")
        throw new Error("از دکمه دریافت و بررسی کالا استفاده کنید.");
      if (!old && value.status !== "new")
        throw new Error("مرجوعی جدید باید در وضعیت جدید ثبت شود.");
      if (
        value.status === "closed" &&
        !["received", "closed"].includes(String(old?.status))
      )
        throw new Error("پرونده را پس از دریافت کالا ببندید.");
      if (value.status === "rejected" && !String(value.notes).trim())
        throw new Error("دلیل رد را وارد کنید.");
    }
    const row: Entity = {
      ...old,
      ...value,
      id: old?.id || id(moduleKey),
      updatedAt: now(),
    };
    if (!db.entities[moduleKey]) db.entities[moduleKey] = [];
    if (old) db.entities[moduleKey][db.entities[moduleKey].indexOf(old)] = row;
    else db.entities[moduleKey].unshift(row);
    if (moduleKey === "brands" && old && old.name !== row.name)
      db.products
        .filter((p) => p.brand === old.name)
        .forEach((p) => (p.brand = String(row.name)));
    audit(
      db,
      actor,
      old ? "ویرایش رکورد" : "ایجاد رکورد",
      moduleKey,
      row.id,
      old,
      row,
    );
    return row;
  }
  if (action === "archive") {
    if (
      !["products", "content", "brands", "suppliers", "discounts"].includes(
        moduleKey,
      )
    )
      throw new Error("آرشیو این رکورد مجاز نیست.");
    const row =
      moduleKey === "products"
        ? need(db.products.find((p) => p.id === recordId))
        : need(db.entities[moduleKey]?.find((e) => e.id === recordId));
    const before = structuredClone(row);
    row.status =
      moduleKey === "products" || moduleKey === "content"
        ? "archived"
        : "inactive";
    row.updatedAt = now();
    audit(db, actor, "آرشیو", moduleKey, row.id, before, row);
    return row;
  }
  throw new Error("عملیات شناخته‌شده نیست.");
}
export function stateFor(db: Database, session: Session): AdminState {
  const state = structuredClone(db) as AdminState;
  state.session = session;
  state.products.forEach((p) => {
    p.availableCount = availableStock(db, p);
    p.available = p.availableCount > 0;
  });
  state.products = canRead(session.role, "products") ? state.products : [];
  state.devices = canRead(session.role, "inventory") ? state.devices : [];
  state.orders = canRead(session.role, "orders") ? state.orders : [];
  state.payments = canRead(session.role, "payments") ? state.payments : [];
  state.refunds = canRead(session.role, "payments") ? state.refunds : [];
  state.invoices = canRead(session.role, "invoices") ? state.invoices : [];
  state.movements = canRead(session.role, "inventory") ? state.movements : [];
  state.audit = ["admin", "manager", "analyst"].includes(session.role)
    ? state.audit
    : [];
  Object.keys(state.entities).forEach((module) => {
    if (
      !canRead(
        session.role,
        module === "supplier-payments" ? "purchases" : module,
      )
    )
      state.entities[module] = [];
  });
  if (session.role === "analyst") {
    state.orders.forEach((o) => {
      o.phone = "••••••";
      o.address = "پنهان";
    });
    state.entities.customers?.forEach((c) => {
      c.phone = "••••••";
      c.address = "پنهان";
    });
    state.entities.requests?.forEach((c) => (c.phone = "••••••"));
    state.invoices.forEach((i) => {
      i.order.phone = "••••••";
      i.order.address = "پنهان";
    });
    state.audit.forEach((a) => {
      a.before = "";
      a.after = "";
    });
  }
  return state;
}
