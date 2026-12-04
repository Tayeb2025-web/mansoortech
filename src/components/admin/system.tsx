"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Save, RotateCcw, Printer } from "lucide-react";
import { settingsSchema } from "@/schemas/admin";
import { canWrite } from "@/lib/admin-config";
import type { Audit, Settings } from "@/types/admin";
import { useAdmin } from "./provider";
import { DataTable, Heading, Modal, date, money } from "./shared";
import { EntitiesPage } from "./entities";
export function SettingsPage() {
  const { state } = useAdmin();
  if (!state) return null;
  return <SettingsForm defaults={state.settings} />;
}
function SettingsForm({ defaults }: { defaults: Settings }) {
  const { session, mutate, busy, error } = useAdmin();
  const [reset, setReset] = useState(false);
  const [phrase, setPhrase] = useState("");
  const form = useForm<Settings>({
    defaultValues: defaults,
    resolver: zodResolver(settingsSchema),
  });
  const {
    reset: resetForm,
    formState: { isDirty },
  } = form;
  useEffect(() => {
    if (!isDirty) resetForm(defaults);
  }, [defaults, isDirty, resetForm]);
  const writable = canWrite(session.role, "settings");
  return (
    <>
      <Heading
        title="تنظیمات فروشگاه"
        description="هویت، ارسال و قواعد عملیاتی از یک نقطه مدیریت می‌شوند."
      />
      <form
        className="ad-card"
        onSubmit={form.handleSubmit(async (data) => {
          if (await mutate({ action: "settings", data })) form.reset(data);
        })}
      >
        <div className="ad-form-section">
          <h2>هویت و اطلاعات تماس</h2>
          <p>فقط اطلاعات تأییدشده فروشگاه را منتشر کنید.</p>
          <div className="ad-form-grid">
            <label>
              نام فروشگاه
              <input {...form.register("storeName")} readOnly={!writable} />
            </label>
            <label>
              شعار
              <input {...form.register("tagline")} readOnly={!writable} />
            </label>
            <label>
              تماس تأییدشده
              <input
                {...form.register("contact")}
                dir="ltr"
                readOnly={!writable}
              />
            </label>
            <label>
              نشانی
              <input {...form.register("address")} readOnly={!writable} />
            </label>
          </div>
        </div>
        <div className="ad-form-section">
          <h2>منطقه و نمایش</h2>
          <p>پیش‌فرض پروژه مطابق افغانستان است.</p>
          <div className="ad-form-grid">
            <label>
              واحد پول
              <select {...form.register("currency")}>
                <option value="AFN">AFN · افغانی</option>
              </select>
            </label>
            <label>
              منطقه زمانی
              <select {...form.register("timezone")}>
                <option value="Asia/Kabul">Asia/Kabul</option>
              </select>
            </label>
            <label>
              ارقام پنل
              <select {...form.register("numerals")} disabled={!writable}>
                <option value="fa">فارسی</option>
                <option value="en">انگلیسی</option>
              </select>
            </label>
            <label>
              تم پیش‌فرض
              <select
                value={String(form.watch("darkMode"))}
                onChange={(e) =>
                  form.setValue("darkMode", e.target.value === "true", {
                    shouldDirty: true,
                  })
                }
                disabled={!writable}
              >
                <option value="false">روشن</option>
                <option value="true">تاریک</option>
              </select>
            </label>
          </div>
        </div>
        <div className="ad-form-section">
          <h2>ارسال و رزرو</h2>
          <p>هزینه ارسال صفر در Demo به معنی اعلام ارسال رایگان واقعی نیست.</p>
          <div className="ad-form-grid">
            <label>
              هزینه نمونه ارسال (افغانی)
              <input
                type="number"
                min="0"
                {...form.register("shipping", { valueAsNumber: true })}
                readOnly={!writable}
              />
            </label>
            <label>
              انقضای رزرو پرداخت‌نشده (ساعت)
              <input
                type="number"
                min="1"
                max="168"
                {...form.register("reservationHours", { valueAsNumber: true })}
                readOnly={!writable}
              />
            </label>
            <label>
              آستانه عمومی موجودی کم
              <input
                type="number"
                min="0"
                {...form.register("lowStock", { valueAsNumber: true })}
                readOnly={!writable}
              />
            </label>
          </div>
          {Object.values(form.formState.errors).map((e, i) => (
            <p className="ad-field-error" key={i}>
              {e.message || "مقادیر را بررسی کنید."}
            </p>
          ))}
        </div>
        {error && <p className="ad-error">{error}</p>}
        <div className="ad-form-footer">
          <span>تنظیمات مالی سفارش‌های قبلی تغییر نمی‌کنند.</span>
          {writable && (
            <button className="ad-button" disabled={busy}>
              <Save size={16} />
              ذخیره تنظیمات
            </button>
          )}
        </div>
      </form>
    </>
  );
}
export function AuditPage() {
  const { state } = useAdmin();
  const [detail, setDetail] = useState<Audit | null>(null);
  if (!state) return null;
  const columns: ColumnDef<Audit, unknown>[] = [
    {
      accessorKey: "at",
      header: "زمان",
      cell: ({ row }) => date(row.original.at, true),
    },
    { accessorKey: "actor", header: "مدیر" },
    { accessorKey: "action", header: "عملیات" },
    { accessorKey: "module", header: "بخش" },
    { accessorKey: "record", header: "رکورد" },
    {
      id: "actions",
      header: "جزئیات",
      cell: ({ row }) => (
        <button
          className="ad-text-button"
          onClick={() => setDetail(row.original)}
        >
          قبل و بعد
        </button>
      ),
    },
  ];
  return (
    <>
      <Heading
        title="گزارش فعالیت مدیران"
        description="سابقه تغییرات حساس؛ سوابق از رابط پنل قابل حذف یا ویرایش نیستند."
      />
      <DataTable data={state.audit} columns={columns} filename="audit-log" />
      {detail && (
        <Modal title={detail.action} onClose={() => setDetail(null)}>
          <div className="ad-details">
            <div>
              <small>مدیر</small>
              <strong>{detail.actor}</strong>
            </div>
            <div>
              <small>تاریخ</small>
              <strong>{date(detail.at, true)}</strong>
            </div>
          </div>
          <div className="ad-form-section">
            <h2>مقدار قبلی</h2>
            <pre
              style={{
                fontSize: 11,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                direction: "ltr",
                background: "var(--ad-bg)",
                padding: 16,
                borderRadius: 8,
              }}
            >
              {detail.before || "—"}
            </pre>
            <h2>مقدار جدید</h2>
            <pre
              style={{
                fontSize: 11,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                direction: "ltr",
                background: "var(--ad-bg)",
                padding: 16,
                borderRadius: 8,
              }}
            >
              {detail.after || "—"}
            </pre>
          </div>
        </Modal>
      )}
    </>
  );
}
export function AccountingPage() {
  const { state } = useAdmin();
  const [days, setDays] = useState(30);
  if (!state) return null;
  const start = Date.now() - days * 86400000;
  const orders = state.orders.filter(
    (o) => o.status !== "cancelled" && Date.parse(o.createdAt) >= start,
  );
  const revenue = orders.reduce((s, o) => s + o.subtotal - o.discount, 0);
  const costs = orders.reduce(
    (s, o) =>
      s + o.items.reduce((n, i) => n + (i.costTotal ?? i.cost * i.quantity), 0),
    0,
  );
  const refunds = state.refunds
    .filter((r) => Date.parse(r.createdAt) >= start)
    .reduce((s, r) => s + r.amount, 0);
  const expenses =
    state.entities.accounting
      ?.filter(
        (r) =>
          r.type === "expense" && new Date(String(r.date)).getTime() >= start,
      )
      .reduce((s, r) => s + Number(r.amount), 0) || 0;
  const received = state.payments
    .filter((p) => p.status === "success" && Date.parse(p.createdAt) >= start)
    .reduce((s, p) => s + p.amount, 0);
  const purchases = state.entities.purchases || [];
  return (
    <>
      <Heading
        title="گزارش مالی فروشگاه"
        description="فروش ثبت‌شده، بهای کالا و وجه وصول‌شده با تعریف مستقل."
      >
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          aria-label="دوره گزارش مالی"
        >
          <option value="7">۷ روز اخیر</option>
          <option value="30">۳۰ روز اخیر</option>
          <option value="90">۹۰ روز اخیر</option>
        </select>
        <button className="ad-button secondary" onClick={() => window.print()}>
          <Printer size={16} />
          چاپ گزارش
        </button>
      </Heading>
      <div className="ad-stats-grid">
        {[
          ["فروش خالص ثبت‌شده", revenue - refunds],
          ["بهای کالاهای سفارش", costs],
          ["سود برآوردی پس از هزینه", revenue - costs - refunds - expenses],
          ["وصول وجه پس از بازپرداخت", received - refunds],
        ].map(([label, v]) => (
          <div className="ad-stat" key={String(label)}>
            <div>{label}</div>
            <strong>{money(Number(v))}</strong>
          </div>
        ))}
      </div>
      <div className="ad-module-info">
        سود نمایش‌داده‌شده برآورد سفارش‌های ثبت‌شده با بهای Snapshot است؛ گزارش
        حسابداری قانونی یا سود تحقق‌یافته قطعی نیست. هزینه‌های ثبت‌نشده در این
        محاسبه وجود ندارند.
      </div>
      <section className="ad-card" style={{ marginBottom: 24 }}>
        <div className="ad-section-header">
          <h2>حساب تأمین‌کنندگان</h2>
        </div>
        <div className="ad-table-scroll">
          <table>
            <thead>
              <tr>
                <th>تأمین‌کننده</th>
                <th>خرید ثبت‌شده</th>
                <th>پرداخت‌شده</th>
                <th>مانده پرداختنی</th>
              </tr>
            </thead>
            <tbody>
              {state.entities.suppliers.map((s) => {
                const relevant = purchases.filter(
                  (p) => p.supplierId === s.id && p.status !== "cancelled",
                );
                const total = relevant.reduce(
                  (n, p) => n + Number(p.amount),
                  0,
                );
                const paid = relevant.reduce((n, p) => n + Number(p.paid), 0);
                return (
                  <tr key={s.id}>
                    <td>{String(s.name)}</td>
                    <td>{money(total)}</td>
                    <td>{money(paid)}</td>
                    <td>{money(total - paid)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <div className="ad-section-header">
        <h2>اسناد هزینه و مانده‌ها</h2>
      </div>
      <EntitiesPage module="accounting" embedded />
    </>
  );
}
