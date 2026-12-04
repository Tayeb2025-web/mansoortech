// Bundled by scripts/build-edge.cjs. This file runs only in Supabase Edge.
import { createClient } from "npm:@supabase/supabase-js@2.117.3";
import { createHash, randomUUID } from "node:crypto";
import { z } from "npm:zod@4.6.5";
import {
  createOrder,
  createRequest,
  execute,
  expireReservations,
  stateFor,
} from "../../../src/lib/server/admin-engine";
import { publicProducts } from "../../../src/lib/public-products";
import { canWrite, roleLabels } from "../../../src/lib/admin-config";
import type { Database, Session, Command } from "../../../src/types/admin";

const url = Deno.env.get("SUPABASE_URL")!;
const secrets = Deno.env.get("SUPABASE_SECRET_KEYS");
const key = secrets
  ? JSON.parse(secrets).default
  : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const origins = new Set(["https://higgsrad.ir", "https://www.higgsrad.ir"]);
class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
async function rpc<T>(
  name: string,
  args?: Record<string, unknown>,
): Promise<T> {
  const { data, error } = await sb.rpc(name, args);
  if (error) {
    console.error("Database operation", name, error.code);
    throw new ApiError(
      503,
      "دریافت یا ذخیره داده انجام نشد. دوباره تلاش کنید.",
    );
  }
  return data as T;
}
function actor(db: Database, userId: string): Session {
  const profile = db.entities.administrators.find(
    (p) => p.id === userId && p.status === "active",
  );
  if (!profile)
    throw new ApiError(403, "حساب شما دسترسی فعال به مدیریت ندارد.");
  return {
    name: String(profile.name),
    role: profile.role as Session["role"],
    expires: Date.now() + 3600000,
  };
}
async function transact<T>(operation: (db: Database) => T): Promise<T> {
  for (let attempt = 0; attempt < 12; attempt++) {
    const db = await rpc<Database>("mt_read_state");
    const revision = db.revision;
    expireReservations(db);
    const result = operation(db);
    const committed = await rpc<boolean>("mt_commit_state", {
      p_revision: revision,
      p_state: db,
    });
    if (committed) return result;
    await new Promise((r) =>
      setTimeout(r, 30 + Math.random() * 80 * (attempt + 1)),
    );
  }
  throw new ApiError(409, "داده هم‌زمان تغییر کرد؛ دوباره تلاش کنید.");
}
async function snapshot(): Promise<Database> {
  const db = await rpc<Database>("mt_read_state");
  const count = db.audit.length;
  expireReservations(db);
  if (db.audit.length === count) return db;
  return transact((state) => state);
}
async function user(request: Request, required = false) {
  const header = request.headers.get("authorization");
  if (!header) {
    if (required) throw new ApiError(401, "برای ادامه وارد حساب شوید.");
    return null;
  }
  if (!header.startsWith("Bearer "))
    throw new ApiError(401, "نشست معتبر نیست.");
  const { data, error } = await sb.auth.getUser(header.slice(7));
  if (error || !data.user)
    throw new ApiError(401, "نشست منقضی شده است؛ دوباره وارد شوید.");
  return data.user;
}
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
async function limit(request: Request, operation: string) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    request.headers.get("cf-connecting-ip") ||
    "unknown";
  if (
    !(await rpc<boolean>("mt_limit", {
      p_key: hash(`${operation}:${ip}`),
      p_limit: operation === "checkout" ? 10 : 30,
    }))
  )
    throw new ApiError(
      429,
      "تعداد درخواست‌ها زیاد است؛ چند دقیقه دیگر تلاش کنید.",
    );
}
const commandSchema = z.object({
  action: z.string().max(50),
  module: z.string().max(50).optional(),
  id: z.string().max(150).optional(),
  data: z.record(z.string(), z.unknown()).optional(),
  key: z.string().optional(),
});
function safeOrder(order: Database["orders"][number]) {
  return {
    id: order.id,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt,
    items: order.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      image: i.image,
    })),
  };
}
Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  const local =
    origin && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin);
  const allowed = !origin || origins.has(origin) || local;
  const headers = {
    "Access-Control-Allow-Origin": allowed
      ? origin || "https://higgsrad.ir"
      : "https://higgsrad.ir",
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
  const respond = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), { status, headers });
  if (!allowed) return respond({ error: "دامنه درخواست مجاز نیست." }, 403);
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (request.method !== "POST")
    return respond({ error: "روش درخواست معتبر نیست." }, 405);
  try {
    if (new URL(request.url).searchParams.get("operation") === "upload") {
      const auth = await user(request, true);
      const db = await snapshot();
      const s = actor(db, auth!.id);
      if (!canWrite(s.role, "products") && !canWrite(s.role, "content"))
        throw new ApiError(403, "مجوز بارگذاری تصویر ندارید.");
      if (Number(request.headers.get("content-length") || 0) > 5500000)
        throw new ApiError(413, "تصویر باید کمتر از ۵ مگابایت باشد.");
      const file = (await request.formData()).get("file");
      if (
        !(file instanceof File) ||
        file.size > 5242880 ||
        file.type !== "image/webp"
      )
        throw new ApiError(
          400,
          "تصویر WebP معتبر و کمتر از ۵ مگابایت لازم است.",
        );
      const bytes = new Uint8Array(await file.arrayBuffer());
      const magic = new TextDecoder().decode(bytes.slice(0, 12));
      if (!magic.startsWith("RIFF") || magic.slice(8) !== "WEBP")
        throw new ApiError(400, "محتوای تصویر معتبر نیست.");
      const name = `${randomUUID()}.webp`;
      const { error } = await sb.storage
        .from("product-media")
        .upload(name, bytes, {
          contentType: "image/webp",
          upsert: false,
          cacheControl: "31536000",
        });
      if (error) throw new ApiError(503, "ذخیره تصویر انجام نشد.");
      return respond({
        url: sb.storage.from("product-media").getPublicUrl(name).data.publicUrl,
      });
    }
    if (Number(request.headers.get("content-length") || 0) > 262144)
      throw new ApiError(413, "درخواست بیش از اندازه بزرگ است.");
    const raw = await request.text();
    if (raw.length > 262144) throw new ApiError(413, "درخواست بزرگ است.");
    const { operation, data } = z
      .object({ operation: z.string().max(30), data: z.unknown().optional() })
      .parse(JSON.parse(raw));
    if (operation === "deleteUnusedMedia") {
      const auth = await user(request, true);
      const db = await snapshot();
      if (actor(db, auth!.id).role !== "admin")
        throw new ApiError(403, "مجوز حذف تصویر ندارید.");
      const { name } = z
        .object({ name: z.string().regex(/^[0-9a-f-]{36}\.webp$/) })
        .parse(data);
      if (JSON.stringify(db).includes(name))
        throw new ApiError(409, "این تصویر در اطلاعات فروشگاه استفاده می‌شود.");
      const { error } = await sb.storage.from("product-media").remove([name]);
      if (error) throw new ApiError(503, "حذف تصویر انجام نشد.");
      return respond({ ok: true });
    }
    if (operation === "catalog") {
      const db = await snapshot();
      return respond({
        products: publicProducts(db),
        shipping: db.settings.shipping,
        settings: db.settings,
        revision: db.revision,
        brands: db.entities.brands.filter((b) => b.status === "active"),
        content: db.entities.content.filter((c) => c.status === "published"),
      });
    }
    if (operation === "activate") {
      await limit(request, operation);
      const input = z
        .object({
          token: z.string().min(48).max(150),
          password: z.string().min(12).max(128),
        })
        .parse(data);
      const email = await rpc<string | null>("mt_claim_activation", {
        p_hash: hash(input.token),
      });
      if (!email)
        throw new ApiError(
          403,
          "لینک فعال‌سازی معتبر نیست، استفاده شده یا منقضی شده است.",
        );
      // The unguessable single-use setup link is issued to the owner explicitly.
      // No email is sent and passwords never appear in logs or application tables.
      const { error } = await sb.auth.admin.createUser({
        email,
        password: input.password,
        email_confirm: true,
      });
      if (error)
        throw new ApiError(
          409,
          "حساب از قبل وجود دارد یا ایجاد نشد. از صفحه ورود استفاده کنید.",
        );
      return respond({ email });
    }
    if (operation === "checkout" || operation === "consultation") {
      await limit(request, operation);
      const auth = await user(request);
      const visitor: Session = { name: "وب‌سایت", role: "support", expires: 0 };
      return respond(
        await transact((db) => {
          if (operation === "consultation") {
            const r = createRequest(db, data, visitor);
            return { id: r.id };
          }
          if ((data as { method?: string })?.method !== "cash")
            throw new ApiError(
              400,
              "درگاه آنلاین هنوز فعال نیست؛ پرداخت هنگام تحویل را انتخاب کنید.",
            );
          const existing = db.orders.find(
            (o) => o.key === (data as { key?: string })?.key,
          );
          if (
            existing &&
            (existing as unknown as { userId?: string }).userId &&
            (existing as unknown as { userId: string }).userId !== auth?.id
          )
            throw new ApiError(409, "کلید سفارش معتبر نیست.");
          const o = createOrder(db, data, visitor);
          if (!existing && auth) Object.assign(o, { userId: auth.id });
          return { id: o.id, total: o.total };
        }),
      );
    }
    const auth = await user(request, true);
    if (operation === "myOrders") {
      const { data: rows, error } = await sb
        .from("mt_orders")
        .select("payload")
        .eq("user_id", auth!.id);
      if (error) throw new ApiError(503, "دریافت سفارش‌ها انجام نشد.");
      return respond(rows.map((r) => safeOrder(r.payload)));
    }
    if (operation === "adminState") {
      const db = await snapshot();
      return respond(stateFor(db, actor(db, auth!.id)));
    }
    if (operation === "staffAccess") {
      const db = await snapshot();
      if (actor(db, auth!.id).role !== "admin")
        throw new ApiError(403, "فقط مدیر کل می‌تواند دسترسی بدهد.");
      const input = z
        .object({
          email: z.email(),
          name: z.string().min(2).max(100),
          role: z.enum(Object.keys(roleLabels) as [string, ...string[]]),
        })
        .parse(data);
      await rpc("mt_grant_staff", {
        p_email: input.email,
        p_name: input.name,
        p_role: input.role,
        p_actor: auth!.id,
      });
      return respond({ ok: true });
    }
    if (operation === "command") {
      const cmd = commandSchema.parse(data) as Command;
      if (cmd.action === "reset")
        throw new ApiError(
          403,
          "بازنشانی آزمایشی روی داده Supabase فعال نیست.",
        );
      return respond(
        await transact((db) => {
          const s = actor(db, auth!.id);
          execute(db, cmd, s);
          return stateFor(db, s);
        }),
      );
    }
    throw new ApiError(404, "عملیات پیدا نشد.");
  } catch (error) {
    if (error instanceof ApiError)
      return respond({ error: error.message }, error.status);
    if (error instanceof z.ZodError)
      return respond(
        { error: error.issues[0]?.message || "اطلاعات فرم معتبر نیست." },
        400,
      );
    if (error instanceof SyntaxError)
      return respond({ error: "درخواست معتبر نیست." }, 400);
    return respond(
      { error: error instanceof Error ? error.message : "عملیات انجام نشد." },
      400,
    );
  }
});
