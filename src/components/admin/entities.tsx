"use client";
import { AdminLink as Link } from "./routing";
import { StaffAccess } from "./staff-access";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Plus,
  Pencil,
  Eye,
  PackageCheck,
  CheckCheck,
  ArrowUpLeft,
  Wallet,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  canWrite,
  modules,
  statusLabels,
  roleLabels,
} from "@/lib/admin-config";
import { entitySchema } from "@/schemas/admin";
import type { Entity, EntityValue } from "@/types/admin";
import { useAdmin } from "./provider";
import {
  Badge,
  Confirm,
  DataTable,
  Empty,
  Heading,
  Modal,
  date,
  money,
} from "./shared";
export function EntityForm({
  module,
  row,
  onClose,
}: {
  module: string;
  row?: Entity;
  onClose: () => void;
}) {
  const { state, mutate, busy, error } = useAdmin();

  const config = modules[module];
  const defaults: Record<string, EntityValue> = {};
  config.fields.forEach(
    (f) =>
      (defaults[f.key] =
        row?.[f.key] ??
        (f.type === "number"
          ? 0
          : f.type === "select"
            ? f.options?.[0][0] || ""
            : f.type === "date"
              ? new Date().toISOString().slice(0, 10)
              : "")),
  );
  if (!row && state) {
    if (defaults.productId === "")
      defaults.productId = state.products[0]?.id || "";
    if (defaults.supplierId === "")
      defaults.supplierId = state.entities.suppliers[0]?.id || "";
    if (defaults.orderId === "") defaults.orderId = state.orders[0]?.id || "";
    if ("quantity" in defaults) defaults.quantity = 1;
  }
  const form = useForm<Record<string, EntityValue>>({
    defaultValues: defaults,
  });
  if (!state) return null;
  const close = () => {
    if (
      !form.formState.isDirty ||
      window.confirm("تغییرات ذخیره‌نشده کنار گذاشته شوند؟")
    )
      onClose();
  };
  return (
    <Modal
      title={`${row ? "ویرایش" : "افزودن"} · ${config.label}`}
      onClose={close}
    >
      <form
        onSubmit={form.handleSubmit(async (values) => {
          const parsed = entitySchema(module).safeParse(values);
          if (!parsed.success) {
            parsed.error.issues.forEach((issue) =>
              form.setError(String(issue.path[0]), {
                message: /[\u0600-\u06ff]/.test(issue.message)
                  ? issue.message
                  : "مقدار معتبر وارد کنید.",
              }),
            );
            return;
          }
          if (
            await mutate({
              action: "entity",
              module,
              id: row?.id,
              data: parsed.data,
            })
          )
            onClose();
        })}
      >
        <div className="ad-form-grid">
          {config.fields.map((f) => {
            let options = f.options;
            if (f.key === "productId")
              options = state.products.map((p) => [p.id, p.name]);
            if (f.key === "supplierId")
              options = state.entities.suppliers.map((s) => [
                s.id,
                String(s.name),
              ]);
            if (f.key === "orderId")
              options = state.orders.map((o) => [o.id, `${o.id} · ${o.name}`]);
            return (
              <label
                key={f.key}
                className={f.type === "textarea" ? "ad-span-2" : ""}
              >
                {f.label}
                {f.required && " *"}
                {options ? (
                  <select
                    aria-label={`${f.label}${f.required ? " *" : ""}`}
                    {...form.register(f.key)}
                    aria-readonly={f.readonly}
                  >
                    {options.map(([v, label]) => (
                      <option key={v} value={v}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea
                    aria-label={`${f.label}${f.required ? " *" : ""}`}
                    rows={4}
                    {...form.register(f.key)}
                  />
                ) : (
                  <input
                    aria-label={`${f.label}${f.required ? " *" : ""}`}
                    type={
                      f.type === "number"
                        ? "number"
                        : f.type === "date"
                          ? "date"
                          : "text"
                    }
                    min={f.min}
                    max={f.max}
                    readOnly={f.readonly}
                    dir={
                      ["phone", "code", "serial"].includes(f.key)
                        ? "ltr"
                        : undefined
                    }
                    {...form.register(
                      f.key,
                      f.type === "number" ? { valueAsNumber: true } : {},
                    )}
                  />
                )}
                <small className="ad-field-error">
                  {String(form.formState.errors[f.key]?.message || "")}
                </small>
              </label>
            );
          })}
        </div>
        {error && <div className="ad-error">{error}</div>}
        <div className="ad-form-footer">
          <button className="ad-button secondary" type="button" onClick={close}>
            انصراف
          </button>
          <button className="ad-button" disabled={busy}>
            {busy ? "در حال ذخیره…" : "ذخیره تغییرات"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function EntitiesPage({
  module,
  recordId,
  embedded = false,
}: {
  module: string;
  recordId?: string;
  embedded?: boolean;
}) {
  const { state, session, mutate, busy } = useAdmin();
  const [editing, setEditing] = useState<Entity | null | undefined>();
  const [receive, setReceive] = useState<Entity | null>(null);
  const [convert, setConvert] = useState<Entity | null>(null);
  const [supplierPayment, setSupplierPayment] = useState<Entity | null>(null);
  if (!state) return null;
  const config = modules[module];
  if (!config) return <Empty />;
  const writable = canWrite(session.role, module);
  const rows = state.entities[module] || [];
  const row = recordId ? rows.find((r) => r.id === recordId) : undefined;
  const columns: ColumnDef<Entity, unknown>[] = config.columns.map((key) => ({
    accessorKey: key,
    header: config.fields.find((f) => f.key === key)?.label || key,
    cell: ({ row }) => {
      const v = row.original[key];
      if (key === "status") return <Badge value={String(v)} />;
      if (["amount", "budget", "cost", "quote", "paid"].includes(key))
        return <span>{money(Number(v || 0))}</span>;
      if (key === "role")
        return (
          <span>{roleLabels[v as keyof typeof roleLabels] || String(v)}</span>
        );
      if (key === "type")
        return (
          <span>
            {v === "consultation"
              ? "مشاوره خرید"
              : v === "configuration"
                ? "پیکربندی دلخواه"
                : statusLabels[String(v)] || String(v)}
          </span>
        );
      if (key === "name")
        return (
          <Link
            href={`/adminpanel/${module}/${row.original.id}`}
            className="ad-cell-title"
          >
            {String(v)}
          </Link>
        );
      if (key === "productId")
        return (
          <span dir="ltr">
            {state.products.find((p) => p.id === v)?.name || String(v)}
          </span>
        );
      if (key === "supplierId")
        return (
          <span>
            {String(
              state.entities.suppliers.find((s) => s.id === v)?.name || v,
            )}
          </span>
        );
      return <span>{String(v ?? "—")}</span>;
    },
  }));
  columns.push({
    id: "actions",
    header: "عملیات",
    cell: ({ row }) => (
      <div className="ad-row-actions">
        <Link
          className="ad-icon"
          href={`/adminpanel/${module}/${row.original.id}`}
          aria-label="مشاهده جزئیات"
        >
          <Eye size={16} />
        </Link>
        {writable &&
          !(module === "purchases" && row.original.status === "received") && (
            <button
              className="ad-icon"
              onClick={() => setEditing(row.original)}
              aria-label="ویرایش رکورد"
            >
              <Pencil size={15} />
            </button>
          )}
        {writable &&
          module === "purchases" &&
          row.original.status !== "cancelled" &&
          Number(row.original.paid) < Number(row.original.amount) && (
            <button
              className="ad-icon"
              aria-label="ثبت پرداخت تأمین‌کننده"
              onClick={() => setSupplierPayment(row.original)}
            >
              <Wallet size={16} />
            </button>
          )}
        {writable &&
          ((module === "purchases" && row.original.status === "new") ||
            (module === "returns" && row.original.status === "approved")) && (
            <button
              className="ad-icon"
              onClick={() => setReceive(row.original)}
              aria-label="دریافت کالا"
            >
              <PackageCheck size={17} />
            </button>
          )}
      </div>
    ),
  });
  return (
    <>
      {embedded && writable && config.create && (
        <div className="ad-heading-actions" style={{ marginBottom: 16 }}>
          <button className="ad-button" onClick={() => setEditing(null)}>
            <Plus size={17} />
            افزودن سند مالی
          </button>
        </div>
      )}
      {!embedded && (
        <Heading
          title={recordId ? String(row?.name || config.label) : config.label}
          description={config.description}
        >
          {module === "administrators" &&
            session.role === "admin" &&
            !recordId && <StaffAccess />}
          {writable && recordId && row && (
            <button className="ad-button" onClick={() => setEditing(row)}>
              <Pencil size={16} />
              ویرایش
            </button>
          )}
          {writable && !recordId && config.create && (
            <button className="ad-button" onClick={() => setEditing(null)}>
              <Plus size={17} />
              افزودن رکورد
            </button>
          )}
          {module === "notifications" && writable && (
            <button
              className="ad-button secondary"
              disabled={busy}
              onClick={() => void mutate({ action: "markRead" })}
            >
              <CheckCheck size={17} />
              خواندن همه
            </button>
          )}
        </Heading>
      )}
      {module === "warranties" && (
        <div className="ad-module-info">
          سیاست‌ها فقط پس از تأیید مدیر فعال شوند؛ سفارش‌ها نسخه شرایط زمان خرید
          را نگه می‌دارند.
        </div>
      )}
      {module === "administrators" && (
        <div className="ad-module-info">
          دسترسی حساب‌های واقعی از ایمیل تأییدشده و نقش ثبت‌شده در سیستم تعیین
          می‌شود. حداقل یک مدیر کل فعال باید باقی بماند.
        </div>
      )}
      {recordId ? (
        row ? (
          <>
            <section className="ad-card">
              <div className="ad-details">
                {config.fields.map((f) => (
                  <div
                    key={f.key}
                    className={f.type === "textarea" ? "ad-span-2" : ""}
                  >
                    <small>{f.label}</small>
                    <strong>
                      {f.key === "status" ? (
                        <Badge value={String(row[f.key])} />
                      ) : (
                        String(row[f.key] ?? "—")
                      )}
                    </strong>
                  </div>
                ))}
                <div>
                  <small>شناسه رکورد</small>
                  <strong dir="ltr">{row.id}</strong>
                </div>
                <div>
                  <small>آخرین تغییر</small>
                  <strong>{date(row.updatedAt, true)}</strong>
                </div>
              </div>
              {module === "requests" &&
                writable &&
                ["quoted", "accepted"].includes(String(row.status)) &&
                !row.orderId && (
                  <div className="ad-form-footer">
                    <span>سفارش با قیمت و موجودی معتبر فعلی ثبت می‌شود.</span>
                    <button
                      className="ad-button"
                      onClick={() => setConvert(row)}
                    >
                      تبدیل به سفارش <ArrowUpLeft size={16} />
                    </button>
                  </div>
                )}
              {row.orderId && (
                <div className="ad-form-footer">
                  <Link
                    href={`/adminpanel/orders/${row.orderId}`}
                    className="ad-text-button"
                  >
                    مشاهده سفارش مرتبط
                  </Link>
                </div>
              )}
            </section>
            {module === "customers" && (
              <section className="ad-card" style={{ marginTop: 20 }}>
                <div className="ad-section-header">
                  <h2>سفارش‌های این مشتری</h2>
                </div>
                <div className="ad-details">
                  {state.orders
                    .filter((o) => o.customerId === row.id)
                    .map((o) => (
                      <div key={o.id}>
                        <Link href={`/adminpanel/orders/${o.id}`}>{o.id}</Link>
                        <small>{money(o.total)}</small>
                        <Badge value={o.status} />
                      </div>
                    ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <Empty text="رکورد پیدا نشد." />
        )
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          filename={`mansoortech-${module}`}
        />
      )}{" "}
      {editing !== undefined && (
        <EntityForm
          module={module}
          row={editing || undefined}
          onClose={() => setEditing(undefined)}
        />
      )}{" "}
      {receive && (
        <Confirm
          title={
            module === "purchases"
              ? "دریافت خرید و ورود موجودی"
              : "دریافت مرجوعی و ارجاع به بررسی"
          }
          onClose={() => setReceive(null)}
          onConfirm={async () => {
            if (
              await mutate({
                action:
                  module === "purchases" ? "receivePurchase" : "receiveReturn",
                id: receive.id,
              })
            )
              setReceive(null);
          }}
        >
          گردش انبار ثبت می‌شود. دستگاه‌های واردشده تا تکمیل بررسی فنی آماده
          فروش نخواهند بود.
        </Confirm>
      )}
      {convert && (
        <ConvertRequest row={convert} onClose={() => setConvert(null)} />
      )}
      {supplierPayment && (
        <SupplierPayment
          row={supplierPayment}
          onClose={() => setSupplierPayment(null)}
        />
      )}
    </>
  );
}
function SupplierPayment({
  row,
  onClose,
}: {
  row: Entity;
  onClose: () => void;
}) {
  const { mutate, busy, error } = useAdmin();
  const remaining = Number(row.amount) - Number(row.paid);
  const form = useForm({
    defaultValues: {
      amount: remaining,
      reference: "",
      key: crypto.randomUUID(),
    },
  });
  return (
    <Modal title="ثبت پرداخت تأمین‌کننده" onClose={onClose}>
      <form
        onSubmit={form.handleSubmit(async (data) => {
          if (
            await mutate({
              action: "supplierPayment",
              data: { ...data, purchaseId: row.id },
            })
          )
            onClose();
        })}
      >
        <div className="ad-form-grid">
          <label>
            مبلغ (افغانی)
            <input
              type="number"
              min="1"
              max={remaining}
              {...form.register("amount", { valueAsNumber: true })}
            />
          </label>
          <label>
            مرجع پرداخت نمایشی
            <input {...form.register("reference")} required minLength={3} />
          </label>
          <small className="ad-span-2">
            مانده قابل پرداخت: {money(remaining)} · این ثبت هیچ پولی منتقل
            نمی‌کند.
          </small>
        </div>
        {error && <p className="ad-error">{error}</p>}
        <div className="ad-form-footer">
          <button className="ad-button" disabled={busy}>
            ثبت پرداخت و اصلاح مانده
          </button>
        </div>
      </form>
    </Modal>
  );
}
function ConvertRequest({
  row,
  onClose,
}: {
  row: Entity;
  onClose: () => void;
}) {
  const { state, mutate, busy, error } = useAdmin();
  const form = useForm({
    defaultValues: {
      productId: "",
      city: "کابل",
      address: "نشانی نمونه",
      key: crypto.randomUUID(),
    },
  });
  if (!state) return null;
  return (
    <Modal title="تبدیل پیشنهاد به سفارش نمایشی" onClose={onClose}>
      <form
        onSubmit={form.handleSubmit(async (values) => {
          if (
            await mutate({
              action: "convertRequest",
              data: { ...values, requestId: row.id },
            })
          )
            onClose();
        })}
      >
        <div className="ad-form-grid">
          <label className="ad-span-2">
            پیکربندی قابل فروش
            <select {...form.register("productId")} required>
              <option value="">انتخاب محصول</option>
              {state.products
                .filter((p) => p.status === "published" && p.available)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {money(p.price)}
                  </option>
                ))}
            </select>
          </label>
          <label>
            شهر / ولایت
            <input {...form.register("city")} required />
          </label>
          <label>
            نشانی نمایشی
            <input {...form.register("address")} required />
          </label>
        </div>
        {error && <p className="ad-error">{error}</p>}
        <div className="ad-form-footer">
          <button className="ad-button" disabled={busy}>
            ثبت سفارش و رزرو کالا
          </button>
        </div>
      </form>
    </Modal>
  );
}
