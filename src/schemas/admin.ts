import { z } from "zod";
import { modules } from "@/lib/admin-config";
export const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (n) => String(n.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (n) => String(n.charCodeAt(0) - 1632));
export const phoneSchema = z
  .string()
  .transform((v) => normalizeDigits(v).replace(/[\s()-]/g, ""))
  .refine(
    (v) => /^(07\d{8}|\+?937\d{8})$/.test(v),
    "شماره معتبر افغانستان وارد کنید.",
  );
export const imageSchema = z
  .string()
  .regex(
    /^(\/(images\/[a-zA-Z0-9_.-]+\.(webp|png|jpg|jpeg)|api\/store\/media\/[a-zA-Z0-9-]+\.webp)|https:\/\/qpigjfjixaqjuusotabj\.supabase\.co\/storage\/v1\/object\/public\/product-media\/[a-zA-Z0-9-]+\.webp)$/,
    "مسیر تصویر فروشگاه یا Supabase معتبر نیست.",
  );
export const productSchema = z
  .object({
    id: z
      .string()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9-]+$/, "شناسه انگلیسی با خط تیره وارد کنید."),
    modelId: z.string().max(80).optional(),
    name: z.string().trim().min(2).max(120),
    brand: z.string().trim().min(1).max(80),
    sku: z.string().trim().min(2).max(80),
    category: z.enum(["laptop", "accessory"]),
    use: z.enum(["everyday", "developer", "gaming", "creator"]),
    price: z.number().int().min(1).max(100000000),
    oldPrice: z.number().int().min(0).max(100000000).optional(),
    cost: z.number().int().min(0).max(100000000),
    stock: z.number().int().min(0).max(1000),
    minStock: z.number().int().min(0).max(1000),
    cpu: z.string().max(150),
    gpu: z.string().max(150),
    ram: z.number().int().min(0).max(1024),
    storage: z.number().int().min(0).max(100000),
    screen: z.number().min(0).max(100),
    resolution: z.string().max(100),
    condition: z.string().min(1).max(100),
    image: imageSchema,
    gallery: z.array(imageSchema).max(12),
    badge: z.string().max(80).optional(),
    description: z.string().min(10).max(5000),
    warrantyId: z.string().max(80),
    status: z.enum(["published", "draft", "archived"]),
  })
  .refine((p) => p.price >= p.cost, {
    message: "قیمت فروش نباید کمتر از بهای خرید باشد.",
    path: ["price"],
  })
  .refine((p) => !p.oldPrice || p.oldPrice > p.price, {
    message: "قیمت قبل از تخفیف باید بیشتر از قیمت فعلی باشد.",
    path: ["oldPrice"],
  });
export const deviceSchema = z.object({
  productId: z.string().min(1),
  serial: z.string().trim().min(3).max(100),
  status: z.enum(["testing", "ready", "repair", "damaged"]),
  grade: z.enum(["A", "B", "C", "new"]),
  battery: z.number().int().min(0).max(100),
  cycles: z.number().int().min(0).max(100000),
  warehouse: z.string().min(1),
  checks: z.string().max(2000),
  notes: z.string().max(2000),
  cost: z.number().int().min(0).max(100000000),
});
export function entitySchema(module: string) {
  const config = modules[module];
  if (!config) throw new Error("بخش معتبر نیست.");
  const shape: Record<string, z.ZodType> = {};
  config.fields.forEach((f) => {
    if (f.type === "number")
      shape[f.key] = z
        .number()
        .int()
        .min(f.min || 0)
        .max(f.max || 100000000);
    else if (f.type === "select")
      shape[f.key] = z
        .string()
        .refine(
          (v) => f.options?.some((o) => o[0] === v),
          "گزینه معتبر انتخاب کنید.",
        );
    else
      shape[f.key] = z
        .string()
        .trim()
        .min(f.required ? 1 : 0)
        .max(f.type === "textarea" ? 5000 : 1000);
  });
  if (shape.phone) shape.phone = phoneSchema;
  if (shape.image) shape.image = imageSchema;
  if (shape.endDate) shape.endDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
  if (shape.date) shape.date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
  return z.object(shape);
}
export const checkoutSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema,
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(3).max(500),
  method: z.enum(["cash", "hesabpay"]),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        quantity: z.number().int().min(1).max(5),
      }),
    )
    .min(1)
    .max(30),
  code: z.string().max(80).optional(),
  key: z.string().min(16).max(100),
});
export const requestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema,
  type: z.enum(["consultation", "configuration"]),
  use: z.string().min(1).max(100),
  budget: z.number().int().min(1000).max(500000),
  message: z.string().trim().min(3).max(1500),
  key: z.string().min(16).max(100),
});
export const settingsSchema = z.object({
  storeName: z.string().min(2).max(100),
  tagline: z.string().max(200),
  contact: z.string().max(200),
  address: z.string().max(500),
  timezone: z.literal("Asia/Kabul"),
  currency: z.literal("AFN"),
  shipping: z.number().int().min(0).max(1000000),
  lowStock: z.number().int().min(0).max(1000),
  reservationHours: z.number().int().min(1).max(168),
  darkMode: z.boolean(),
  numerals: z.enum(["fa", "en"]),
});
