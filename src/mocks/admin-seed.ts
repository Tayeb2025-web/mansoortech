import { products } from "@/lib/products";
import { roleLabels } from "@/lib/admin-config";
import type { Database, Entity, Order, OrderItem } from "@/types/admin";
const at = (days = 0) => new Date(Date.now() - days * 86400000).toISOString();
const entity = (
  id: string,
  data: Record<string, string | number | boolean>,
): Entity => ({ id, updatedAt: at(), ...data });
export function seedDatabase(): Database {
  const db: Database = {
    version: 1,
    revision: 0,
    products: products.map((p, i) => ({
      ...p,
      sku: `MT-${String(i + 1).padStart(4, "0")}`,
      status: "published",
      cost: Math.round(p.price * 0.72),
      stock: p.available ? (p.category === "laptop" ? 7 : 24) : 0,
      minStock: 2,
      gallery: [p.image],
      warrantyId: "warranty-demo",
      updatedAt: at(i % 3),
    })),
    devices: [],
    orders: [],
    payments: [],
    refunds: [],
    invoices: [],
    entities: {},
    movements: [],
    audit: [],
    settings: {
      storeName: "منصورتک",
      tagline: "قدرت برای پیشرفت. تخصص برای انتخاب.",
      contact: "",
      address: "",
      timezone: "Asia/Kabul",
      currency: "AFN",
      shipping: 0,
      lowStock: 2,
      reservationHours: 24,
      darkMode: false,
      numerals: "fa",
    },
  };
  db.products
    .filter((p) => p.category === "laptop")
    .forEach((p, pi) => {
      for (let n = 0; n < p.stock; n++)
        db.devices.push({
          id: `device-${pi}-${n}`,
          productId: p.id,
          serial: `DEMO-MT-${pi + 1}-${String(n + 1).padStart(3, "0")}`,
          status: n === 6 ? "testing" : "ready",
          grade: "A",
          battery: 86 + (n % 10),
          cycles: 110 + n * 23,
          warehouse: "warehouse-main",
          checks: "نمایشگر، کیبورد، پورت‌ها و شارژر: بررسی نمونه",
          notes: "دستگاه و نتیجه تست ساختگی برای نمایش پنل",
          cost: p.cost,
          orderId: "",
          updatedAt: at(n % 3),
        });
    });
  const people = [
    ["احمد فرید", "0700000001", "کابل"],
    ["مریم نوری", "0700000002", "هرات"],
    ["حمید رحمانی", "0700000003", "مزارشریف"],
    ["سارا احمدی", "0700000004", "کابل"],
    ["فرید حسینی", "0700000005", "جلال‌آباد"],
    ["لیلا امیری", "0700000006", "بامیان"],
  ];
  db.entities.customers = people.map((p, i) =>
    entity(`customer-${i + 1}`, {
      name: p[0],
      phone: p[1],
      city: p[2],
      address: "نشانی ساختگی برای آزمایش",
      status: "active",
      notes: "پرونده نمونه",
    }),
  );
  const orderSpecs: [number, number, Order["status"], number][] = [
    [0, 0, "completed", 6],
    [1, 2, "completed", 4],
    [2, 4, "completed", 3],
    [3, 1, "shipped", 1],
    [4, 3, "preparing", 0],
    [5, 0, "new", 0],
    [0, 6, "delivered", 0],
  ];
  orderSpecs.forEach(([ci, pi, status, days], i) => {
    const p = db.products[pi];
    const customer = db.entities.customers[ci];
    const device = db.devices.find(
      (d) => d.productId === p.id && d.status === "ready",
    );
    const id = `MT-2026-${1041 + i}`;
    const warranty =
      "سیاست نمایشی؛ شرایط واقعی گارانتی نیازمند تأیید فروشگاه است.";
    const item: OrderItem = {
      productId: p.id,
      name: p.name,
      sku: p.sku,
      quantity: 1,
      price: p.price,
      cost: p.cost,
      condition: p.condition,
      specs: `${p.cpu} / ${p.ram}GB / ${p.storage}GB`,
      image: p.image,
      deviceIds: device ? [device.id] : [],
      serials: device ? [device.serial] : [],
      costTotal: p.cost,
      warranty,
    };
    if (device) {
      device.status = ["completed", "delivered", "shipped"].includes(status)
        ? "sold"
        : "reserved";
      device.orderId = id;
    }
    if (
      p.category === "accessory" &&
      ["completed", "delivered", "shipped"].includes(status)
    )
      p.stock--;
    const order: Order = {
      id,
      customerId: customer.id,
      name: String(customer.name),
      phone: String(customer.phone),
      city: String(customer.city),
      address: String(customer.address),
      method: i % 2 ? "cash" : "hesabpay",
      items: [item],
      subtotal: p.price,
      shipping: 0,
      discount: 0,
      total: p.price,
      status,
      notes: "سفارش نمونه؛ پرداخت واقعی انجام نشده",
      createdAt: at(days),
      key: `seed-${i}`,
      history: [{ status, at: at(days), actor: "مدیر نمونه" }],
    };
    db.orders.push(order);
    db.payments.push({
      id: `payment-${i}`,
      orderId: id,
      amount: order.total,
      method: order.method,
      status: ["completed", "delivered", "shipped"].includes(status)
        ? "success"
        : "pending",
      reference: `DEMO-${1041 + i}`,
      createdAt: at(days),
    });
    db.invoices.push({
      id: `INV-${1041 + i}`,
      orderId: id,
      order: structuredClone(order),
      storeName: db.settings.storeName,
      contact: "",
      createdAt: at(days),
    });
  });
  db.entities.categories = [
    entity("category-laptop", {
      name: "لپ‌تاپ‌ها",
      code: "laptop",
      description: "برای کار، خلق و پیشرفت",
      position: 1,
      status: "active",
    }),
    entity("category-accessory", {
      name: "لوازم جانبی",
      code: "accessory",
      description: "همراه‌های کوچک میز کار",
      position: 2,
      status: "active",
    }),
  ];
  db.entities.brands = ["Lenovo", "HP", "Dell", "Apple", "Generic"].map(
    (name, i) =>
      entity(`brand-${i}`, {
        name,
        description: [
          "همراه حرفه‌ای برای کار و گیمینگ",
          "تعادل کیفیت و قیمت",
          "برای کار و برنامه‌نویسی",
          "طراحی مینیمال و خلاقیت",
          "لوازم جانبی روزمره",
        ][i],
        image:
          db.products.find((p) => p.brand === name)?.image ||
          "/images/accessories.webp",
        position: i,
        status: "active",
      }),
  );
  db.entities.warehouses = [
    entity("warehouse-main", {
      name: "انبار اصلی منصورتک",
      code: "WH-01",
      manager: "مسئول انبار نمونه",
      address: "کابل · نشانی نمونه",
      status: "active",
    }),
  ];
  db.entities.requests = [
    entity("request-1", {
      name: "فرید حسینی",
      phone: "0700000005",
      type: "configuration",
      use: "برنامه‌نویسی و کار",
      budget: 30000,
      message: "لپ‌تاپ Lenovo با رم ۳۲ و SSD یک ترابایت؛ سازگاری نیازمند بررسی",
      assignee: "کارشناس نمونه",
      quote: 0,
      notes: "",
      status: "new",
    }),
    entity("request-2", {
      name: "سارا احمدی",
      phone: "0700000004",
      type: "consultation",
      use: "طراحی و تولید محتوا",
      budget: 45000,
      message: "انتخاب لپ‌تاپ سبک برای طراحی",
      assignee: "",
      quote: 42000,
      notes: "پیشنهاد آزمایشی MacBook Air M1",
      status: "quoted",
    }),
    entity("request-3", {
      name: "حمید رحمانی",
      phone: "0700000003",
      type: "configuration",
      use: "گیمینگ",
      budget: 65000,
      message: "Legion با گرافیک اختصاصی",
      assignee: "کارشناس نمونه",
      quote: 58000,
      notes: "",
      status: "reviewing",
    }),
  ];
  db.entities.warranties = [
    entity("warranty-demo", {
      name: "سیاست نمونه منصورتک",
      days: 0,
      coverage:
        "مدت و شرایط واقعی پیش از فروش باید تأیید شوند. این متن فقط برای نمایش پنل است.",
      exclusions: "نیازمند تأیید",
      status: "draft",
    }),
  ];
  const firstDevice = db.devices.find((d) => d.orderId === db.orders[0].id);
  db.entities["service-cases"] = [
    entity("service-1", {
      name: "بررسی باتری ThinkPad",
      orderId: db.orders[0].id,
      serial: firstDevice?.serial || "",
      issue: "بررسی شارژدهی باتری",
      condition: "دستگاه و شارژر · اطلاعات نمونه",
      technician: "کارشناس فنی نمونه",
      notes: "در انتظار تست",
      cost: 0,
      status: "reviewing",
    }),
  ];
  db.entities.returns = [
    entity("return-1", {
      name: "درخواست بررسی دستگاه",
      orderId: db.orders[1].id,
      reason: "نیاز به بررسی نمایشگر",
      notes: "",
      status: "new",
    }),
  ];
  db.entities.discounts = [
    entity("discount-1", {
      name: "شروع یک انتخاب خوب",
      code: "MANSOOR5",
      percent: 5,
      maxAmount: 2000,
      minimum: 10000,
      limit: 20,
      used: 0,
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      status: "active",
    }),
  ];
  db.entities.suppliers = [
    entity("supplier-1", {
      name: "رحمان احمدی",
      company: "تأمین سخت‌افزار نمونه",
      phone: "0700000010",
      address: "کابل · نمونه",
      notes: "",
      status: "active",
    }),
  ];
  db.entities.purchases = [
    entity("purchase-1", {
      name: "خرید نمونه ThinkPad",
      supplierId: "supplier-1",
      productId: "thinkpad-t14",
      quantity: 2,
      amount: 35280,
      paid: 20000,
      notes: "کالا هنوز دریافت نشده است",
      status: "new",
    }),
  ];
  db.entities.accounting = [
    entity("finance-1", {
      name: "آماده‌سازی دستگاه‌ها",
      type: "expense",
      amount: 1800,
      reference: "",
      date: new Date().toISOString().slice(0, 10),
      notes: "هزینه ساختگی",
    }),
  ];
  db.entities.content = [
    entity("content-1", {
      name: "تخصص برای انتخاب",
      page: "/",
      body: "از نیاز تو شروع می‌کنیم؛ تا همراهی مناسب برای کار، درس و خلق پیدا کنی.",
      status: "published",
    }),
    entity("content-2", {
      name: "پیش از خرید، شرایط را بشناس",
      page: "/support",
      body: "مدت گارانتی، محدوده ارسال و سیاست مرجوعی پیش از خرید واقعی باید تأیید شوند.",
      status: "published",
    }),
  ];
  db.entities.notifications = [
    entity("notice-1", {
      name: "سه درخواست نیازمند بررسی",
      body: "درخواست‌های مشاوره و پیکربندی را بررسی کنید.",
      link: "/adminpanel/requests",
      status: "unread",
    }),
    entity("notice-2", {
      name: "سفارش‌های آماده پیگیری",
      body: "وضعیت آماده‌سازی و پرداخت سفارش‌ها را بررسی کنید.",
      link: "/adminpanel/orders",
      status: "unread",
    }),
  ];
  db.entities.administrators = Object.entries(roleLabels).map(([role, name]) =>
    entity(`admin-${role}`, { name, role, status: "active" }),
  );
  db.audit.push({
    id: "audit-seed",
    actor: "سیستم",
    role: "admin",
    action: "ایجاد داده نمونه",
    module: "system",
    record: "seed",
    before: "",
    after: "داده‌های ساختگی منصورتک",
    at: at(),
  });
  return db;
}
