"use client";
import { AdminLink as Link } from "./routing";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Pencil,
  Eye,
  ClipboardCheck,
  ArrowLeftRight,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import type { Device, Movement } from "@/types/admin";
import { deviceSchema } from "@/schemas/admin";
import { canWrite } from "@/lib/admin-config";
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
  number,
} from "./shared";
export function Inventory({ sub, id }: { sub?: string; id?: string }) {
  const { state, session } = useAdmin();
  const [editing, setEditing] = useState<Device | null | undefined>();
  const [stock, setStock] = useState(false);
  const [product, setProduct] = useState("");
  if (!state) return null;
  const writable = canWrite(session.role, "inventory");
  const columns: ColumnDef<Device, unknown>[] = [
    {
      accessorKey: "serial",
      header: "سریال دستگاه",
      cell: ({ row }) => (
        <Link
          href={`/adminpanel/inventory/devices/${row.original.id}`}
          className="ad-cell-title"
          dir="ltr"
        >
          {row.original.serial}
        </Link>
      ),
    },
    {
      accessorKey: "productId",
      header: "محصول",
      cell: ({ row }) => (
        <span dir="ltr">
          {state.products.find((p) => p.id === row.original.productId)?.name ||
            row.original.productId}
        </span>
      ),
    },
    { accessorKey: "grade", header: "درجه" },
    {
      accessorKey: "battery",
      header: "سلامت باتری",
      cell: ({ row }) => (
        <span>
          {row.original.battery
            ? `${number(row.original.battery)}٪`
            : "ثبت نشده"}
        </span>
      ),
    },
    {
      accessorKey: "warehouse",
      header: "انبار",
      cell: ({ row }) => (
        <span>
          {String(
            state.entities.warehouses.find(
              (w) => w.id === row.original.warehouse,
            )?.name || row.original.warehouse,
          )}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "وضعیت",
      cell: ({ row }) => <Badge value={row.original.status} />,
    },
    {
      id: "actions",
      header: "عملیات",
      cell: ({ row }) => (
        <div className="ad-row-actions">
          <Link
            href={`/adminpanel/inventory/devices/${row.original.id}`}
            className="ad-icon"
            aria-label="مشاهده دستگاه"
          >
            <Eye size={16} />
          </Link>
          {writable && !["sold", "reserved"].includes(row.original.status) && (
            <button
              className="ad-icon"
              aria-label="ویرایش دستگاه"
              onClick={() => setEditing(row.original)}
            >
              <Pencil size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];
  const movements: ColumnDef<Movement, unknown>[] = [
    {
      accessorKey: "at",
      header: "تاریخ",
      cell: ({ row }) => date(row.original.at, true),
    },
    { accessorKey: "productId", header: "محصول" },
    { accessorKey: "type", header: "عملیات" },
    {
      accessorKey: "quantity",
      header: "تعداد",
      cell: ({ row }) => number(row.original.quantity),
    },
    { accessorKey: "reference", header: "مرجع" },
    { accessorKey: "actor", header: "ثبت‌کننده" },
    { accessorKey: "notes", header: "توضیح" },
  ];
  const d = id ? state.devices.find((d) => d.id === id) : undefined;
  return (
    <>
      <Heading
        title={
          sub === "transactions"
            ? "گردش موجودی"
            : sub === "stocktaking"
              ? "انبارگردانی"
              : d
                ? "پرونده دستگاه"
                : "موجودی، دقیق و قابل پیگیری."
        }
        description="هر دستگاه یک سریال؛ هر تغییر یک سابقه روشن."
      >
        {writable && (
          <>
            <button
              className="ad-button secondary"
              onClick={() => setStock(true)}
            >
              <ArrowLeftRight size={17} />
              تعدیل موجودی
            </button>
            <button className="ad-button" onClick={() => setEditing(null)}>
              <Plus size={17} />
              ورود دستگاه
            </button>
          </>
        )}
      </Heading>
      <div className="ad-form-tabs" style={{ marginBottom: 20, padding: 0 }}>
        {[
          ["", "دستگاه‌ها"],
          ["transactions", "گردش انبار"],
          ["stocktaking", "انبارگردانی"],
          ["warehouses", "انبارها"],
        ].map(([p, label]) => (
          <Link
            key={p}
            href={
              p === "warehouses"
                ? "/adminpanel/warehouses"
                : `/adminpanel/inventory${p ? `/${p}` : ""}`
            }
            className="ad-button secondary compact"
          >
            {label}
          </Link>
        ))}
      </div>
      {sub === "transactions" ? (
        <DataTable
          data={state.movements}
          columns={movements}
          filename="stock-movements"
        />
      ) : sub === "stocktaking" ? (
        <Stocktaking />
      ) : id ? (
        d ? (
          <>
            <section className="ad-card">
              <div className="ad-section-header">
                <h2 dir="ltr">{d.serial}</h2>
                <Badge value={d.status} />
              </div>
              <div className="ad-details">
                {[
                  [
                    "محصول",
                    state.products.find((p) => p.id === d.productId)?.name ||
                      d.productId,
                  ],
                  ["درجه کیفی", d.grade],
                  ["سلامت باتری", d.battery ? `${d.battery}%` : "ثبت نشده"],
                  ["چرخه باتری", String(d.cycles)],
                  ["بهای خرید", money(d.cost)],
                  ["انبار", d.warehouse],
                  ["گزارش تست", d.checks || "هنوز تست ثبت نشده"],
                  ["یادداشت", d.notes],
                  ["تاریخ تغییر", date(d.updatedAt, true)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <small>{label}</small>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="ad-form-footer">
                {d.orderId && (
                  <Link
                    className="ad-text-button"
                    href={`/adminpanel/orders/${d.orderId}`}
                  >
                    سفارش تخصیص‌یافته
                  </Link>
                )}
                {writable && !["sold", "reserved"].includes(d.status) && (
                  <button className="ad-button" onClick={() => setEditing(d)}>
                    ثبت نتیجه بررسی
                  </button>
                )}
              </div>
            </section>
          </>
        ) : (
          <Empty text="دستگاه پیدا نشد." />
        )
      ) : (
        <>
          <div className="ad-summary-strip">
            <div>
              <span>دستگاه‌های آماده فروش</span>
              <strong>
                {number(
                  state.devices.filter((d) => d.status === "ready").length,
                )}
              </strong>
            </div>
            <div>
              <span>رزروشده</span>
              <strong>
                {number(
                  state.devices.filter((d) => d.status === "reserved").length,
                )}
              </strong>
            </div>
            <div>
              <span>در انتظار تست و تعمیر</span>
              <strong>
                {number(
                  state.devices.filter((d) =>
                    ["testing", "repair"].includes(d.status),
                  ).length,
                )}
              </strong>
            </div>
          </div>
          <DataTable
            data={state.devices.filter(
              (d) => !product || d.productId === product,
            )}
            columns={columns}
            filename="device-units"
          >
            <select
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              aria-label="فیلتر مدل دستگاه"
            >
              <option value="">همه مدل‌ها</option>
              {state.products
                .filter((p) => p.category === "laptop")
                .map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </DataTable>
          <section className="ad-card" style={{ marginTop: 20 }}>
            <div className="ad-section-header">
              <h2>موجودی لوازم جانبی</h2>
            </div>
            <div className="ad-details">
              {state.products
                .filter((p) => p.category === "accessory")
                .map((p) => (
                  <div key={p.id}>
                    <small dir="ltr">{p.name}</small>
                    <strong>
                      {number(p.availableCount || 0)} واحد قابل فروش
                    </strong>
                  </div>
                ))}
            </div>
          </section>
        </>
      )}
      {editing !== undefined && (
        <DeviceForm
          device={editing || undefined}
          onClose={() => setEditing(undefined)}
        />
      )}{" "}
      {stock && <StockForm onClose={() => setStock(false)} />}
    </>
  );
}
function DeviceForm({
  device,
  onClose,
}: {
  device?: Device;
  onClose: () => void;
}) {
  const { state, mutate, busy, error } = useAdmin();
  const form = useForm<z.infer<typeof deviceSchema>>({
    resolver: zodResolver(deviceSchema),
    defaultValues: device
      ? {
          ...device,
          grade: device.grade as "A" | "B" | "C" | "new",
          status: ["testing", "ready", "repair", "damaged"].includes(
            device.status,
          )
            ? (device.status as "testing")
            : "testing",
        }
      : {
          productId:
            state?.products.find((p) => p.category === "laptop")?.id || "",
          serial: "",
          status: "testing",
          grade: "A",
          battery: 0,
          cycles: 0,
          warehouse: "warehouse-main",
          checks: "",
          notes: "",
          cost: 0,
        },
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
      title={device ? "بررسی و ویرایش دستگاه" : "ورود دستگاه جدید"}
      onClose={close}
    >
      <form
        onSubmit={form.handleSubmit(async (values) => {
          if (await mutate({ action: "device", id: device?.id, data: values }))
            onClose();
        })}
      >
        <div className="ad-form-grid">
          <label>
            محصول
            <select
              {...form.register("productId")}
              aria-readonly={Boolean(device)}
            >
              {state.products
                .filter((p) => p.category === "laptop")
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            سریال یکتا *<input {...form.register("serial")} dir="ltr" />
            <small className="ad-field-error">
              {form.formState.errors.serial?.message}
            </small>
          </label>
          <label>
            وضعیت
            <select {...form.register("status")}>
              <option value="testing">در انتظار تست</option>
              <option value="ready">آماده فروش</option>
              <option value="repair">در تعمیر</option>
              <option value="damaged">آسیب‌دیده</option>
            </select>
          </label>
          <label>
            درجه دستگاه
            <select {...form.register("grade")}>
              <option>A</option>
              <option>B</option>
              <option>C</option>
              <option value="new">نو</option>
            </select>
          </label>
          <label>
            سلامت باتری (%)
            <input
              type="number"
              min="0"
              max="100"
              {...form.register("battery", { valueAsNumber: true })}
            />
          </label>
          <label>
            تعداد چرخه باتری
            <input
              type="number"
              min="0"
              {...form.register("cycles", { valueAsNumber: true })}
            />
          </label>
          <label>
            بهای خرید (افغانی)
            <input
              type="number"
              min="0"
              {...form.register("cost", { valueAsNumber: true })}
            />
          </label>
          <label>
            انبار
            <select {...form.register("warehouse")}>
              {state.entities.warehouses
                .filter((w) => w.status === "active")
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {String(w.name)}
                  </option>
                ))}
            </select>
          </label>
          <label className="ad-span-2">
            گزارش تست نمایشگر، کیبورد، پورت و شارژر
            <textarea rows={3} {...form.register("checks")} />
          </label>
          <label className="ad-span-2">
            وضعیت ظاهری و یادداشت
            <textarea rows={3} {...form.register("notes")} />
          </label>
        </div>
        {error && <p className="ad-error">{error}</p>}
        <div className="ad-form-footer">
          <button type="button" className="ad-button secondary" onClick={close}>
            انصراف
          </button>
          <button className="ad-button" disabled={busy}>
            ذخیره دستگاه
          </button>
        </div>
      </form>
    </Modal>
  );
}
function StockForm({ onClose }: { onClose: () => void }) {
  const { state, mutate, busy, error } = useAdmin();
  const form = useForm({
    defaultValues: {
      productId: state?.products[0]?.id || "",
      quantity: 1,
      notes: "",
    },
  });
  if (!state) return null;
  return (
    <Modal title="تعدیل موجودی با ثبت دلیل" onClose={onClose}>
      <form
        onSubmit={form.handleSubmit(async (data) => {
          if (await mutate({ action: "stock", data })) onClose();
        })}
      >
        <div className="ad-form-grid">
          <label>
            محصول
            <select {...form.register("productId")}>
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            تعداد تغییر (منفی برای کاهش)
            <input
              type="number"
              min="-1000"
              max="1000"
              {...form.register("quantity", { valueAsNumber: true })}
            />
          </label>
          <label className="ad-span-2">
            دلیل تغییر *
            <textarea required minLength={3} {...form.register("notes")} />
          </label>
          <small className="ad-span-2">
            دستگاه جدید در انتظار تست قرار می‌گیرد. کاهش موجودی لپ‌تاپ به معنی
            خارج‌کردن دستگاه آماده از فروش است.
          </small>
        </div>
        {error && <p className="ad-error">{error}</p>}
        <div className="ad-form-footer">
          <button className="ad-button" disabled={busy}>
            ثبت تغییر موجودی
          </button>
        </div>
      </form>
    </Modal>
  );
}
function Stocktaking() {
  const { state, session, mutate, busy, error } = useAdmin();
  const [productId, setProductId] = useState("");
  const [count, setCount] = useState(0);
  const [notes, setNotes] = useState("");
  const [confirm, setConfirm] = useState(false);
  if (!state) return null;
  const p = state.products.find((p) => p.id === productId);
  const expected = p?.availableCount || 0;
  return (
    <section className="ad-card">
      <div className="ad-section-header">
        <h2>
          <ClipboardCheck
            size={18}
            style={{ verticalAlign: "middle", marginLeft: 8 }}
          />
          شمارش موجودی آماده فروش
        </h2>
        <button
          className="ad-button secondary compact"
          onClick={() => window.print()}
        >
          چاپ گزارش
        </button>
      </div>
      <div className="ad-form-section">
        <p>
          برای لپ‌تاپ‌ها، تطبیق سریال و وضعیت هر دستگاه از فهرست دستگاه‌ها انجام
          می‌شود. تعدیل تعداد برای اقلام تعدادی در این فرم ثبت می‌شود.
        </p>
        <div className="ad-form-grid">
          <label>
            لوازم جانبی
            <select
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                setCount(
                  state.products.find((p) => p.id === e.target.value)
                    ?.availableCount || 0,
                );
              }}
            >
              <option value="">انتخاب محصول</option>
              {state.products
                .filter((p) => p.category === "accessory")
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            تعداد شمارش‌شده
            <input
              type="number"
              min="0"
              max="1000"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </label>
          <label>
            موجودی مورد انتظار
            <input value={number(expected)} readOnly />
          </label>
          <label>
            اختلاف
            <input value={number(count - expected)} readOnly />
          </label>
          <label className="ad-span-2">
            دلیل اختلاف / گزارش شمارش
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </label>
        </div>
      </div>
      {error && <p className="ad-error">{error}</p>}
      <div className="ad-form-footer">
        <Link href="/adminpanel/inventory" className="ad-text-button">
          تطبیق سریال دستگاه‌ها
        </Link>
        {canWrite(session.role, "inventory") && (
          <button
            className="ad-button"
            disabled={!p || count === expected || notes.trim().length < 3}
            onClick={() => setConfirm(true)}
          >
            تأیید و اصلاح موجودی
          </button>
        )}
      </div>
      {confirm && (
        <Confirm
          title="ثبت اختلاف انبارگردانی"
          onClose={() => setConfirm(false)}
          onConfirm={async () => {
            if (
              await mutate({
                action: "stocktake",
                data: {
                  productId,
                  expected,
                  counted: count,
                  notes,
                  key: crypto.randomUUID(),
                },
              })
            )
              setConfirm(false);
          }}
        >
          {number(count - expected)} واحد تغییر ثبت خواهد شد؛ این عملیات در گردش
          موجودی و گزارش فعالیت ذخیره می‌شود.
        </Confirm>
      )}
    </section>
  );
}
