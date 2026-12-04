import type { Role } from "@/types/admin";

export const roleLabels: Record<Role, string> = {
  admin: "مدیر کل",
  manager: "مدیر فروشگاه",
  inventory: "مسئول انبار",
  accountant: "مسئول مالی",
  support: "پشتیبانی",
  content: "مدیر محتوا",
  analyst: "تحلیلگر فقط‌خواندنی",
};
export const statusLabels: Record<string, string> = {
  published: "منتشرشده",
  draft: "پیش‌نویس",
  archived: "آرشیو",
  new: "جدید",
  confirmed: "تأییدشده",
  preparing: "در آماده‌سازی",
  ready: "آماده",
  shipped: "ارسال‌شده",
  delivered: "تحویل‌شده",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
  pending: "در انتظار",
  success: "موفق",
  failed: "ناموفق",
  testing: "در انتظار تست",
  repair: "در تعمیر",
  reserved: "رزروشده",
  sold: "فروخته‌شده",
  damaged: "آسیب‌دیده",
  active: "فعال",
  inactive: "غیرفعال",
  reviewing: "در بررسی",
  quoted: "پیشنهاد آماده",
  accepted: "پذیرفته",
  rejected: "ردشده",
  closed: "بسته‌شده",
  received: "دریافت‌شده",
  approved: "تأییدشده",
  returned: "بازگشته",
  unread: "خوانده‌نشده",
  read: "خوانده‌شده",
  income: "درآمد",
  expense: "هزینه",
  receivable: "دریافتنی",
  payable: "پرداختنی",
  cash: "پرداخت هنگام تحویل",
  hesabpay: "حساب‌پی نمایشی",
};
export type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "textarea" | "select" | "date";
  options?: [string, string][];
  required?: boolean;
  min?: number;
  max?: number;
  readonly?: boolean;
};
export type Module = {
  label: string;
  description: string;
  fields: Field[];
  columns: string[];
  create?: boolean;
};
const status = (values: string[]): Field => ({
  key: "status",
  label: "وضعیت",
  type: "select",
  options: values.map((v) => [v, statusLabels[v] || v]),
  required: true,
});
const text = (key: string, label: string, required = true): Field => ({
  key,
  label,
  required,
});
const num = (key: string, label: string, max = 100000000): Field => ({
  key,
  label,
  type: "number",
  min: 0,
  max,
  required: true,
});
export const modules: Record<string, Module> = {
  categories: {
    label: "دسته‌بندی‌ها",
    description: "ساختار کاتالوگ و ترتیب نمایش دسته‌های فروشگاه",
    create: false,
    columns: ["name", "code", "status"],
    fields: [
      text("name", "نام دسته"),
      { ...text("code", "کد دسته"), readonly: true },
      text("description", "توضیح", false),
      num("position", "ترتیب نمایش"),
      status(["active", "inactive"]),
    ],
  },
  brands: {
    label: "برندها",
    description: "برندهای آشنا؛ اطلاعات مشترک پنل و فروشگاه",
    create: true,
    columns: ["name", "description", "status"],
    fields: [
      text("name", "نام برند"),
      text("image", "مسیر تصویر"),
      text("description", "توضیح"),
      num("position", "ترتیب نمایش"),
      status(["active", "inactive"]),
    ],
  },
  warehouses: {
    label: "انبارها",
    description: "محل نگهداری، مسئول و اطلاعات تماس",
    create: true,
    columns: ["name", "code", "manager", "status"],
    fields: [
      text("name", "نام انبار"),
      text("code", "کد انبار"),
      text("manager", "مسئول"),
      text("address", "نشانی", false),
      status(["active", "inactive"]),
    ],
  },
  customers: {
    label: "مشتریان",
    description: "پرونده مشتری و ارتباط با سفارش‌ها و درخواست‌ها",
    create: true,
    columns: ["name", "phone", "city", "status"],
    fields: [
      text("name", "نام مشتری"),
      text("phone", "شماره تماس"),
      text("city", "شهر / ولایت"),
      text("address", "نشانی", false),
      text("notes", "یادداشت داخلی", false),
      status(["active", "inactive"]),
    ],
  },
  requests: {
    label: "مشاوره و پیکربندی",
    description: "از بودجه و نیاز مشتری، تا یک انتخاب درست",
    create: true,
    columns: ["name", "type", "budget", "use", "status"],
    fields: [
      text("name", "نام درخواست‌کننده"),
      text("phone", "شماره تماس"),
      {
        key: "type",
        label: "نوع درخواست",
        type: "select",
        options: [
          ["consultation", "مشاوره خرید"],
          ["configuration", "پیکربندی دلخواه"],
        ],
        required: true,
      },
      text("use", "کاربرد اصلی"),
      num("budget", "بودجه (افغانی)"),
      {
        key: "message",
        label: "مشخصات درخواستی",
        type: "textarea",
        required: true,
      },
      text("assignee", "کارشناس", false),
      num("quote", "مبلغ پیشنهاد (افغانی)"),
      text("notes", "نتیجه بررسی سازگاری", false),
      status(["new", "reviewing", "quoted", "accepted", "rejected", "closed"]),
    ],
  },
  warranties: {
    label: "سیاست‌های گارانتی",
    description: "شرایط تأییدشده؛ نسخه سیاست در سفارش حفظ می‌شود",
    create: true,
    columns: ["name", "days", "coverage", "status"],
    fields: [
      text("name", "عنوان سیاست"),
      num("days", "مدت (روز)", 3650),
      {
        key: "coverage",
        label: "پوشش و شرایط",
        type: "textarea",
        required: true,
      },
      text("exclusions", "استثناها", false),
      status(["draft", "active", "inactive"]),
    ],
  },
  "service-cases": {
    label: "خدمات و گارانتی",
    description: "دریافت دستگاه، بررسی فنی و پیگیری تعمیر",
    create: true,
    columns: ["name", "orderId", "serial", "cost", "status"],
    fields: [
      text("name", "عنوان پرونده"),
      text("orderId", "شماره سفارش"),
      text("serial", "سریال دستگاه"),
      text("issue", "شرح مشکل"),
      text("condition", "وضعیت و اقلام تحویلی"),
      text("technician", "کارشناس", false),
      text("notes", "نتیجه بررسی و قطعات", false),
      num("cost", "هزینه (افغانی)"),
      status([
        "new",
        "received",
        "reviewing",
        "repair",
        "ready",
        "delivered",
        "closed",
      ]),
    ],
  },
  returns: {
    label: "مرجوعی‌ها",
    description: "بررسی سریال، وضعیت دستگاه و تصمیم مرجوعی",
    create: true,
    columns: ["name", "orderId", "reason", "status"],
    fields: [
      text("name", "عنوان درخواست"),
      text("orderId", "شماره سفارش"),
      text("reason", "دلیل درخواست"),
      text("notes", "نتیجه بررسی و تطبیق سریال", false),
      status([
        "new",
        "reviewing",
        "approved",
        "rejected",
        "received",
        "closed",
      ]),
    ],
  },
  discounts: {
    label: "تخفیف‌ها",
    description: "کد تخفیف، محدودیت مصرف و تاریخ اعتبار",
    create: true,
    columns: ["name", "code", "percent", "status"],
    fields: [
      text("name", "عنوان تخفیف"),
      text("code", "کد تخفیف"),
      num("percent", "درصد", 100),
      num("maxAmount", "حداکثر تخفیف (افغانی)"),
      num("minimum", "حداقل سفارش"),
      num("limit", "سقف دفعات استفاده", 100000),
      { key: "endDate", label: "پایان اعتبار", type: "date", required: true },
      status(["active", "inactive"]),
    ],
  },
  suppliers: {
    label: "تأمین‌کنندگان",
    description: "اطلاعات تماس، خریدها و حساب تأمین‌کننده",
    create: true,
    columns: ["name", "company", "phone", "status"],
    fields: [
      text("name", "نام تأمین‌کننده"),
      text("company", "شرکت"),
      text("phone", "شماره تماس"),
      text("address", "نشانی", false),
      text("notes", "یادداشت", false),
      status(["active", "inactive"]),
    ],
  },
  purchases: {
    label: "خریدها",
    description: "ثبت خرید؛ دریافت کالا با گردش انبار انجام می‌شود",
    create: true,
    columns: [
      "name",
      "supplierId",
      "productId",
      "quantity",
      "amount",
      "status",
    ],
    fields: [
      text("name", "عنوان خرید"),
      text("supplierId", "شناسه تأمین‌کننده"),
      text("productId", "شناسه محصول"),
      num("quantity", "تعداد", 1000),
      num("amount", "مبلغ کل (افغانی)"),
      num("paid", "مبلغ پرداخت‌شده"),
      text("notes", "یادداشت", false),
      status(["new", "received", "cancelled"]),
    ],
  },
  accounting: {
    label: "اسناد مالی",
    description: "ثبت هزینه‌ها و دریافتنی‌ها در کنار گزارش فروش",
    create: true,
    columns: ["name", "type", "amount", "reference"],
    fields: [
      text("name", "شرح سند"),
      {
        key: "type",
        label: "نوع",
        type: "select",
        options: ["expense", "receivable", "payable"].map((v) => [
          v,
          statusLabels[v],
        ]),
        required: true,
      },
      num("amount", "مبلغ (افغانی)"),
      text("reference", "مرجع", false),
      { key: "date", label: "تاریخ", type: "date", required: true },
      text("notes", "یادداشت", false),
    ],
  },
  content: {
    label: "محتوای فروشگاه",
    description: "متن قابل انتشار برای صفحات فعلی منصورتک",
    create: true,
    columns: ["name", "page", "status"],
    fields: [
      text("name", "عنوان بخش"),
      {
        key: "page",
        label: "صفحه",
        type: "select",
        required: true,
        options: [
          ["/", "صفحه اصلی"],
          ["/about", "درباره ما"],
          ["/support", "پشتیبانی"],
          ["/contact", "تماس"],
          ["/custom-build", "پیکربندی"],
        ],
      },
      { key: "body", label: "متن", type: "textarea", required: true },
      status(["draft", "published", "archived"]),
    ],
  },
  notifications: {
    label: "اعلان‌ها",
    description: "رویدادهای قابل پیگیری فروشگاه",
    create: false,
    columns: ["name", "body", "status"],
    fields: [
      text("name", "عنوان"),
      text("body", "متن"),
      status(["unread", "read"]),
    ],
  },
  administrators: {
    label: "مدیران و دسترسی‌ها",
    description: "حساب‌های واقعی و نقش‌های مدیریت فروشگاه",
    create: false,
    columns: ["name", "role", "status"],
    fields: [
      text("name", "نام مدیر"),
      {
        key: "role",
        label: "نقش",
        type: "select",
        options: Object.entries(roleLabels),
        required: true,
      },
      status(["active", "inactive"]),
    ],
  },
};
export const navItems = [
  ["dashboard", "داشبورد", "LayoutDashboard", "مدیریت فروشگاه"],
  ["products", "محصولات", "Laptop", "مدیریت فروشگاه"],
  ["categories", "دسته‌بندی‌ها", "Layers", "مدیریت فروشگاه"],
  ["brands", "برندها", "BadgeCheck", "مدیریت فروشگاه"],
  ["inventory", "انبار و دستگاه‌ها", "Package", "مدیریت فروشگاه"],
  ["orders", "سفارش‌ها", "ShoppingBag", "فروش و مشتریان"],
  ["payments", "پرداخت‌ها", "CreditCard", "فروش و مشتریان"],
  ["customers", "مشتریان", "Users", "فروش و مشتریان"],
  ["requests", "مشاوره و پیکربندی", "MessagesSquare", "فروش و مشتریان"],
  ["warranties", "سیاست گارانتی", "ShieldCheck", "خدمات و مالی"],
  ["service-cases", "خدمات و تعمیرات", "Wrench", "خدمات و مالی"],
  ["returns", "مرجوعی‌ها", "RotateCcw", "خدمات و مالی"],
  ["discounts", "تخفیف‌ها", "TicketPercent", "خدمات و مالی"],
  ["suppliers", "تأمین‌کنندگان", "Truck", "خدمات و مالی"],
  ["purchases", "خریدها", "ClipboardList", "خدمات و مالی"],
  ["accounting", "گزارش مالی", "ChartNoAxesCombined", "خدمات و مالی"],
  ["invoices", "فاکتورها", "ReceiptText", "خدمات و مالی"],
  ["content", "محتوای فروشگاه", "FileText", "سیستم"],
  ["notifications", "اعلان‌ها", "Bell", "سیستم"],
  ["administrators", "مدیران و نقش‌ها", "UserCog", "سیستم"],
  ["security/logs", "گزارش فعالیت", "History", "سیستم"],
  ["settings", "تنظیمات", "Settings", "سیستم"],
] as const;
export function canRead(role: Role, module: string) {
  if (["admin", "manager", "analyst"].includes(role))
    return module !== "administrators" || role !== "analyst";
  const allowed: Record<string, string[]> = {
    inventory: [
      "dashboard",
      "products",
      "categories",
      "brands",
      "inventory",
      "warehouses",
      "purchases",
      "suppliers",
    ],
    accountant: [
      "dashboard",
      "products",
      "brands",
      "categories",
      "orders",
      "payments",
      "invoices",
      "accounting",
      "suppliers",
      "purchases",
      "returns",
    ],
    support: [
      "dashboard",
      "products",
      "brands",
      "categories",
      "orders",
      "customers",
      "requests",
      "warranties",
      "service-cases",
      "returns",
    ],
    content: ["dashboard", "content", "brands", "categories"],
  };
  return (allowed[role] || []).includes(module) || module === "notifications";
}
export function canWrite(role: Role, module: string) {
  if (
    role === "accountant" &&
    ["products", "brands", "categories", "orders"].includes(module)
  )
    return false;
  if (
    role === "support" &&
    ["products", "brands", "categories", "warranties"].includes(module)
  )
    return false;
  return (
    role !== "analyst" &&
    canRead(role, module) &&
    (module !== "administrators" || role === "admin") &&
    (module !== "settings" || role === "admin")
  );
}
