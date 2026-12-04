"use client";
import { AdminLink as Link } from "./routing";
import { useAdminRouter } from "./routing";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Plus, Eye, Printer, ReceiptText } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import type { Order, OrderStatus, Payment } from "@/types/admin";
import { canRead, canWrite, statusLabels } from "@/lib/admin-config";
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
export function OrdersPage({ id }: { id?: string }) {
  const { state, session, mutate, busy } = useAdmin();
  const router = useAdminRouter();
  const [create, setCreate] = useState(false);
  const [change, setChange] = useState<OrderStatus | "">("");
  const [confirm, setConfirm] = useState(false);
  const [notes, setNotes] = useState<string | null>(null);
  if (!state) return null;
  const order = id ? state.orders.find((o) => o.id === id) : undefined;
  const writable = canWrite(session.role, "orders");
  const columns: ColumnDef<Order, unknown>[] = [
    {
      accessorKey: "id",
      header: "شماره سفارش",
      cell: ({ row }) => (
        <Link
          className="ad-cell-title"
          href={`/adminpanel/orders/${row.original.id}`}
          dir="ltr"
        >
          {row.original.id}
        </Link>
      ),
    },
    {
      accessorKey: "name",
      header: "مشتری",
      cell: ({ row }) => (
        <>
          <span>{row.original.name}</span>
          <small className="ad-cell-sub">{row.original.city}</small>
        </>
      ),
    },
    {
      accessorKey: "total",
      header: "مبلغ",
      cell: ({ row }) => money(row.original.total),
    },
    {
      accessorKey: "method",
      header: "روش پرداخت",
      cell: ({ row }) => <span>{statusLabels[row.original.method]}</span>,
    },
    {
      accessorKey: "status",
      header: "وضعیت",
      cell: ({ row }) => <Badge value={row.original.status} />,
    },
    {
      accessorKey: "createdAt",
      header: "تاریخ",
      cell: ({ row }) => date(row.original.createdAt),
    },
    {
      id: "actions",
      header: "جزئیات",
      cell: ({ row }) => (
        <Link
          className="ad-icon"
          href={`/adminpanel/orders/${row.original.id}`}
          aria-label={`جزئیات ${row.original.id}`}
        >
          <Eye size={16} />
        </Link>
      ),
    },
  ];
  const invoice = state.invoices.find((i) => i.orderId === id);
  const payments = state.payments.filter((p) => p.orderId === id);
  const received = payments
    .filter((p) => p.status === "success")
    .reduce((s, p) => s + p.amount, 0);
  return (
    <>
      <Heading
        title={
          id ? order?.id || "جزئیات سفارش" : "سفارش‌ها، از انتخاب تا تحویل."
        }
        description={
          id
            ? "قیمت و مشخصات این سفارش در زمان ثبت حفظ شده‌اند."
            : "وضعیت سفارش، پرداخت و تحویل را جداگانه پیگیری کنید."
        }
      >
        {id && (
          <button
            className="ad-button secondary"
            onClick={() => window.print()}
          >
            <Printer size={16} />
            چاپ سفارش
          </button>
        )}
        {session.role !== "analyst" && (
          <Link
            className="ad-button secondary"
            href={
              "/adminpanel/orders/labels" +
              (id ? "?ids=" + encodeURIComponent(id) : "")
            }
          >
            <Printer size={16} />
            برچسب بسته‌بندی
          </Link>
        )}
        {invoice && canRead(session.role, "invoices") && (
          <Link
            className="ad-button"
            href={`/adminpanel/invoices/${invoice.id}`}
          >
            <ReceiptText size={16} />
            فاکتور
          </Link>
        )}
        {!id && writable && (
          <button className="ad-button" onClick={() => setCreate(true)}>
            <Plus size={17} />
            ثبت سفارش
          </button>
        )}
      </Heading>
      {id ? (
        order ? (
          <>
            <div className="ad-detail-grid">
              <section className="ad-card">
                <div className="ad-section-header">
                  <h2>اطلاعات سفارش</h2>
                  <Badge value={order.status} />
                </div>
                <div className="ad-details">
                  {[
                    ["مشتری", order.name],
                    ["شماره تماس", order.phone],
                    ["شهر / ولایت", order.city],
                    ["نشانی", order.address],
                    ["روش پرداخت", statusLabels[order.method]],
                    ["زمان ثبت", date(order.createdAt, true)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <small>{label}</small>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
                {writable && transitions[order.status].length > 0 && (
                  <div className="ad-form-footer">
                    <select
                      aria-label="وضعیت جدید سفارش"
                      value={change}
                      onChange={(e) => setChange(e.target.value as OrderStatus)}
                    >
                      <option value="">وضعیت بعدی</option>
                      {transitions[order.status].map((s) => (
                        <option key={s} value={s}>
                          {statusLabels[s]}
                        </option>
                      ))}
                    </select>
                    <button
                      className="ad-button"
                      disabled={!change || busy}
                      onClick={() => setConfirm(true)}
                    >
                      ثبت وضعیت
                    </button>
                  </div>
                )}
              </section>
              <section className="ad-card">
                <div className="ad-section-header">
                  <h2>تاریخچه سفارش</h2>
                </div>
                <div className="ad-timeline">
                  {order.history.map((h, i) => (
                    <div key={`${h.at}-${i}`}>
                      <strong>{statusLabels[h.status] || h.status}</strong>
                      <small>
                        {h.actor} · {date(h.at, true)}
                      </small>
                    </div>
                  ))}
                </div>
              </section>
            </div>
            <section className="ad-card">
              <div className="ad-section-header">
                <h2>کالاهای سفارش · Snapshot زمان ثبت</h2>
              </div>
              <div className="ad-table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>محصول / پیکربندی</th>
                      <th>تعداد</th>
                      <th>قیمت واحد</th>
                      <th>سریال</th>
                      <th>جمع</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((i) => (
                      <tr key={i.productId}>
                        <td>
                          <div className="ad-mini-product">
                            <Image
                              src={i.image}
                              width={45}
                              height={40}
                              alt=""
                            />
                            <div>
                              <strong dir="ltr">{i.name}</strong>
                              <small className="ad-cell-sub" dir="ltr">
                                {i.specs}
                              </small>
                              <small className="ad-cell-sub">
                                {i.condition}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>{number(i.quantity)}</td>
                        <td>{money(i.price)}</td>
                        <td dir="ltr">
                          {(
                            i.serials ||
                            i.deviceIds.map(
                              (d) =>
                                state.devices.find((device) => device.id === d)
                                  ?.serial || d,
                            )
                          ).join(", ") || "—"}
                        </td>
                        <td>{money(i.price * i.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div
                className="ad-price-breakdown"
                style={{ maxWidth: 370, marginRight: "auto", paddingTop: 14 }}
              >
                <div>
                  <span>جمع کالاها</span>
                  <b>{money(order.subtotal)}</b>
                </div>
                <div>
                  <span>تخفیف</span>
                  <b>{money(order.discount)}</b>
                </div>
                <div>
                  <span>ارسال</span>
                  <b>{money(order.shipping)}</b>
                </div>
                <div>
                  <span>مبلغ نهایی</span>
                  <b>{money(order.total)}</b>
                </div>
                <div>
                  <span>وجه وصول‌شده</span>
                  <b>
                    {canRead(session.role, "payments")
                      ? money(received)
                      : "بررسی در بخش مالی"}
                  </b>
                </div>
              </div>
            </section>
            <div className="ad-detail-grid" style={{ marginTop: 20 }}>
              <section className="ad-card">
                <div className="ad-section-header">
                  <h2>یادداشت داخلی</h2>
                </div>
                <form
                  className="ad-notes-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (
                      await mutate({
                        action: "orderNotes",
                        id,
                        data: { notes: notes ?? order.notes },
                      })
                    )
                      setNotes(null);
                  }}
                >
                  <textarea
                    rows={4}
                    value={notes ?? order.notes}
                    readOnly={!writable}
                    onChange={(e) => setNotes(e.target.value)}
                    aria-label="یادداشت داخلی سفارش"
                  />
                  {writable && (
                    <button className="ad-button" disabled={busy}>
                      ذخیره یادداشت
                    </button>
                  )}
                </form>
              </section>
              <section className="ad-card">
                <div className="ad-section-header">
                  <h2>شرایط ثبت‌شده گارانتی</h2>
                </div>
                <div className="ad-details">
                  {order.items.map((i) => (
                    <div className="ad-span-2" key={i.productId}>
                      <small dir="ltr">{i.name}</small>
                      <strong>{i.warranty}</strong>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        ) : (
          <Empty text="سفارش پیدا نشد." />
        )
      ) : (
        <>
          <div className="ad-summary-strip">
            <div>
              <span>سفارش‌های جدید</span>
              <strong>
                {number(state.orders.filter((o) => o.status === "new").length)}
              </strong>
            </div>
            <div>
              <span>آماده‌سازی و ارسال</span>
              <strong>
                {number(
                  state.orders.filter((o) =>
                    ["confirmed", "preparing", "ready", "shipped"].includes(
                      o.status,
                    ),
                  ).length,
                )}
              </strong>
            </div>
            <div>
              <span>تحویل و تکمیل‌شده</span>
              <strong>
                {number(
                  state.orders.filter((o) =>
                    ["delivered", "completed"].includes(o.status),
                  ).length,
                )}
              </strong>
            </div>
          </div>
          <DataTable
            data={state.orders}
            columns={columns}
            filename="mansoortech-orders"
            bulkLabel="چاپ برچسب انتخاب‌شده‌ها"
            onBulk={
              session.role !== "analyst"
                ? (ids) =>
                    router.push(
                      "/adminpanel/orders/labels?ids=" +
                        encodeURIComponent(ids.join(",")),
                    )
                : undefined
            }
          />
        </>
      )}
      {create && <CreateOrder onClose={() => setCreate(false)} />}{" "}
      {confirm && order && (
        <Confirm
          title={`تغییر وضعیت به ${statusLabels[change]}`}
          onClose={() => setConfirm(false)}
          onConfirm={async () => {
            if (
              await mutate({
                action: "order",
                id: order.id,
                data: { status: change },
              })
            ) {
              setConfirm(false);
              setChange("");
            }
          }}
        >
          وضعیت سفارش و گردش موجودی مرتبط ثبت می‌شوند. پرداخت و وصول وجه مستقل
          از وضعیت تحویل هستند.
        </Confirm>
      )}
    </>
  );
}
function CreateOrder({ onClose }: { onClose: () => void }) {
  const { state, mutate, busy, error } = useAdmin();
  const form = useForm({
    defaultValues: {
      name: "",
      phone: "",
      city: "کابل",
      address: "نشانی نمونه",
      method: "cash",
      productId: "",
      quantity: 1,
      key: crypto.randomUUID(),
    },
  });
  if (!state) return null;
  return (
    <Modal title="ثبت سفارش" onClose={onClose}>
      <form
        onSubmit={form.handleSubmit(async (values) => {
          const { productId, quantity, ...data } = values;
          if (
            await mutate({
              action: "createOrder",
              data: { ...data, items: [{ id: productId, quantity }] },
            })
          )
            onClose();
        })}
      >
        <div className="ad-form-grid">
          <label>
            نام مشتری نمونه
            <input {...form.register("name")} required />
          </label>
          <label>
            تماس نمونه افغانستان
            <input
              {...form.register("phone")}
              required
              dir="ltr"
              placeholder="0700000000"
            />
          </label>
          <label>
            شهر / ولایت
            <input {...form.register("city")} required />
          </label>
          <label>
            نشانی
            <input {...form.register("address")} required />
          </label>
          <label className="ad-span-2">
            محصول
            <select {...form.register("productId")} required>
              <option value="">انتخاب کنید</option>
              {state.products
                .filter((p) => p.status === "published" && p.available)
                .map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.name} · {money(p.price)}
                  </option>
                ))}
            </select>
          </label>
          <label>
            تعداد
            <input
              type="number"
              min="1"
              max="5"
              {...form.register("quantity", { valueAsNumber: true })}
            />
          </label>
          <label>
            روش پرداخت
            <select {...form.register("method")}>
              <option value="cash">پرداخت هنگام تحویل</option>
              <option value="hesabpay">حساب‌پی نمایشی</option>
            </select>
          </label>
        </div>
        {error && <p className="ad-error">{error}</p>}
        <div className="ad-form-footer">
          <button className="ad-button" disabled={busy}>
            ثبت سفارش و رزرو
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function PaymentsPage() {
  const { state, session } = useAdmin();
  const [decision, setDecision] = useState<Payment | null>(null);
  const [refund, setRefund] = useState<Payment | null>(null);
  if (!state) return null;
  const columns: ColumnDef<Payment, unknown>[] = [
    { accessorKey: "id", header: "شناسه پرداخت" },
    {
      accessorKey: "orderId",
      header: "سفارش",
      cell: ({ row }) => (
        <Link href={`/adminpanel/orders/${row.original.orderId}`} dir="ltr">
          {row.original.orderId}
        </Link>
      ),
    },
    {
      accessorKey: "amount",
      header: "مبلغ",
      cell: ({ row }) => money(row.original.amount),
    },
    {
      accessorKey: "method",
      header: "روش",
      cell: ({ row }) =>
        statusLabels[row.original.method] || row.original.method,
    },
    {
      accessorKey: "status",
      header: "وضعیت",
      cell: ({ row }) => <Badge value={row.original.status} />,
    },
    { accessorKey: "reference", header: "مرجع تراکنش" },
    {
      accessorKey: "createdAt",
      header: "زمان",
      cell: ({ row }) => date(row.original.createdAt),
    },
    {
      id: "actions",
      header: "عملیات",
      cell: ({ row }) =>
        canWrite(session.role, "payments") ? (
          <div className="ad-row-actions">
            {row.original.status === "pending" && (
              <button
                className="ad-text-button"
                onClick={() => setDecision(row.original)}
              >
                بررسی پرداخت
              </button>
            )}
            {row.original.status === "success" && (
              <button
                className="ad-text-button"
                onClick={() => setRefund(row.original)}
              >
                بازپرداخت
              </button>
            )}
          </div>
        ) : null,
    },
  ];
  return (
    <>
      <Heading
        title="پرداخت‌ها و وصول وجه"
        description="پرداخت هنگام تحویل و حساب‌پی؛ همه تراکنش‌ها در این محیط شبیه‌سازی هستند."
      />
      <div className="ad-summary-strip">
        <div>
          <span>وجه وصول‌شده نمایشی</span>
          <strong>
            {money(
              state.payments
                .filter((p) => p.status === "success")
                .reduce((s, p) => s + p.amount, 0),
            )}
          </strong>
        </div>
        <div>
          <span>در انتظار وصول</span>
          <strong>
            {money(
              state.payments
                .filter((p) => p.status === "pending")
                .reduce((s, p) => s + p.amount, 0),
            )}
          </strong>
        </div>
        <div>
          <span>بازپرداخت‌ها</span>
          <strong>
            {money(state.refunds.reduce((s, r) => s + r.amount, 0))}
          </strong>
        </div>
      </div>
      <DataTable
        data={state.payments}
        columns={columns}
        filename="mansoortech-payments"
      />
      {state.refunds.length > 0 && (
        <section className="ad-card" style={{ marginTop: 20 }}>
          <div className="ad-section-header">
            <h2>سوابق بازپرداخت</h2>
          </div>
          <div className="ad-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>سفارش</th>
                  <th>مبلغ</th>
                  <th>دلیل</th>
                  <th>تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {state.refunds.map((r) => (
                  <tr key={r.id}>
                    <td>{r.orderId}</td>
                    <td>{money(r.amount)}</td>
                    <td>{r.reason}</td>
                    <td>{date(r.createdAt, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {decision && (
        <PaymentDecision payment={decision} onClose={() => setDecision(null)} />
      )}{" "}
      {refund && (
        <RefundForm payment={refund} onClose={() => setRefund(null)} />
      )}
    </>
  );
}
function PaymentDecision({
  payment,
  onClose,
}: {
  payment: Payment;
  onClose: () => void;
}) {
  const { mutate, busy, error } = useAdmin();
  const form = useForm({
    defaultValues: {
      status: "success",
      reference: `MANUAL-DEMO-${Date.now()}`,
    },
  });
  return (
    <Modal title="بررسی و تأیید پرداخت نمایشی" onClose={onClose}>
      <form
        onSubmit={form.handleSubmit(async (data) => {
          if (await mutate({ action: "payment", id: payment.id, data }))
            onClose();
        })}
      >
        <div className="ad-form-grid">
          <label>
            نتیجه بررسی
            <select {...form.register("status")}>
              <option value="success">تأیید وصول وجه</option>
              <option value="failed">رد پرداخت</option>
            </select>
          </label>
          <label>
            مرجع و توضیح تأیید
            <input {...form.register("reference")} required minLength={3} />
          </label>
          <small className="ad-span-2">
            {money(payment.amount)} برای {payment.orderId}؛ این ثبت هیچ پولی
            منتقل نمی‌کند.
          </small>
        </div>
        {error && <p className="ad-error">{error}</p>}
        <div className="ad-form-footer">
          <button className="ad-button" disabled={busy}>
            ثبت نتیجه بررسی
          </button>
        </div>
      </form>
    </Modal>
  );
}
function RefundForm({
  payment,
  onClose,
}: {
  payment: Payment;
  onClose: () => void;
}) {
  const { state, mutate, busy, error } = useAdmin();
  const remaining =
    payment.amount -
    (state?.refunds
      .filter((r) => r.paymentId === payment.id)
      .reduce((s, r) => s + r.amount, 0) || 0);
  const form = useForm({
    defaultValues: {
      amount: remaining,
      reason: "",
      returnId: "",
      key: crypto.randomUUID(),
    },
  });
  const returns =
    state?.entities.returns.filter(
      (r) =>
        r.orderId === payment.orderId &&
        ["received", "closed"].includes(String(r.status)),
    ) || [];
  return (
    <Modal title="بازپرداخت نمایشی با ثبت سند" onClose={onClose}>
      <form
        onSubmit={form.handleSubmit(async (data) => {
          if (
            await mutate({
              action: "refund",
              data: { ...data, paymentId: payment.id },
            })
          )
            onClose();
        })}
      >
        <div className="ad-form-grid">
          <label>
            مبلغ بازپرداخت
            <input
              type="number"
              min="1"
              max={remaining}
              {...form.register("amount", { valueAsNumber: true })}
            />
          </label>
          <label>
            پرونده مرجوعی دریافت‌شده
            <select {...form.register("returnId")} required>
              <option value="">انتخاب پرونده</option>
              {returns.map((r) => (
                <option key={r.id} value={r.id}>
                  {String(r.name)}
                </option>
              ))}
            </select>
          </label>
          <label className="ad-span-2">
            دلیل و توضیح *
            <textarea {...form.register("reason")} required minLength={3} />
          </label>
          <small className="ad-span-2">
            حداکثر قابل بازپرداخت: {money(remaining)}. ابتدا پرونده مرجوعی و
            دریافت کالا باید ثبت شود.
          </small>
          <label
            className="ad-span-2"
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <input type="checkbox" required />
            مبلغ و پرونده را بررسی کردم؛ ثبت بازپرداخت را تأیید می‌کنم.
          </label>
        </div>
        {error && <p className="ad-error">{error}</p>}
        <div className="ad-form-footer">
          <button
            className="ad-button"
            disabled={busy || !returns.length || remaining <= 0}
          >
            ثبت بازپرداخت
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function InvoicesPage({ id }: { id?: string }) {
  const { state } = useAdmin();
  if (!state) return null;
  const invoice = state.invoices.find((i) => i.id === id);
  const columns: ColumnDef<(typeof state.invoices)[number], unknown>[] = [
    {
      accessorKey: "id",
      header: "شماره فاکتور",
      cell: ({ row }) => (
        <Link href={`/adminpanel/invoices/${row.original.id}`} dir="ltr">
          {row.original.id}
        </Link>
      ),
    },
    { accessorKey: "orderId", header: "سفارش" },
    { id: "name", accessorFn: (i) => i.order.name, header: "مشتری" },
    {
      id: "amount",
      accessorFn: (i) => i.order.total,
      header: "مبلغ",
      cell: ({ row }) => money(row.original.order.total),
    },
    {
      accessorKey: "createdAt",
      header: "تاریخ",
      cell: ({ row }) => date(row.original.createdAt),
    },
    {
      id: "actions",
      header: "عملیات",
      cell: ({ row }) => (
        <Link
          className="ad-text-button"
          href={`/adminpanel/invoices/${row.original.id}`}
        >
          نمایش و چاپ
        </Link>
      ),
    },
  ];
  return (
    <>
      <Heading
        title={id ? "فاکتور فروش" : "فاکتورها"}
        description="نسخه پایدار اطلاعات زمان ثبت؛ چاپ A4 و ذخیره PDF از پنجره چاپ."
      >
        {invoice && (
          <button className="ad-button" onClick={() => window.print()}>
            <Printer size={17} />
            چاپ / ذخیره PDF
          </button>
        )}
      </Heading>
      {id ? (
        invoice ? (
          <article className="ad-invoice">
            <div className="ad-invoice-head">
              <div>
                <h2>{invoice.storeName}</h2>
                <p>MANSOORTECH · قدرت برای پیشرفت، تخصص برای انتخاب</p>
                <p>{invoice.contact || "اطلاعات تماس نیازمند تأیید"}</p>
              </div>
              <div>
                <h3>فاکتور فروش</h3>
                <p dir="ltr">{invoice.id}</p>
                <p>{date(invoice.createdAt, true)}</p>
              </div>
            </div>
            <div className="ad-details">
              <div>
                <small>خریدار</small>
                <strong>{invoice.order.name}</strong>
              </div>
              <div>
                <small>شماره سفارش</small>
                <strong dir="ltr">{invoice.orderId}</strong>
              </div>
              <div>
                <small>تماس</small>
                <strong dir="ltr">{invoice.order.phone}</strong>
              </div>
              <div>
                <small>نشانی</small>
                <strong>
                  {invoice.order.city} · {invoice.order.address}
                </strong>
              </div>
            </div>
            <div className="ad-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>شرح کالا / پیکربندی</th>
                    <th>تعداد</th>
                    <th>قیمت واحد</th>
                    <th>جمع</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.order.items.map((i) => (
                    <tr key={i.productId}>
                      <td>
                        <strong dir="ltr">{i.name}</strong>
                        <small className="ad-cell-sub" dir="ltr">
                          {i.specs}
                        </small>
                        <small className="ad-cell-sub">{i.condition}</small>
                        <small className="ad-cell-sub" dir="ltr">
                          {(
                            i.serials ||
                            i.deviceIds.map(
                              (d) =>
                                state.devices.find((device) => device.id === d)
                                  ?.serial || d,
                            )
                          ).join(", ")}
                        </small>
                      </td>
                      <td>{number(i.quantity)}</td>
                      <td>{money(i.price)}</td>
                      <td>{money(i.quantity * i.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              className="ad-price-breakdown"
              style={{ marginRight: "auto", maxWidth: 330, paddingTop: 20 }}
            >
              <div>
                <span>جمع کالاها</span>
                <b>{money(invoice.order.subtotal)}</b>
              </div>
              <div>
                <span>تخفیف</span>
                <b>{money(invoice.order.discount)}</b>
              </div>
              <div>
                <span>هزینه ارسال</span>
                <b>{money(invoice.order.shipping)}</b>
              </div>
              <div>
                <span>جمع نهایی (AFN)</span>
                <b>{money(invoice.order.total)}</b>
              </div>
            </div>
            <div style={{ fontSize: 10, lineHeight: 2, marginTop: 15 }}>
              {invoice.order.items.map((i) => (
                <p key={i.productId}>
                  گارانتی {i.name}: {i.warranty}
                </p>
              ))}
              <p>
                روش پرداخت: {statusLabels[invoice.order.method]} · این سند نمونه
                است و پرداخت واقعی را تأیید نمی‌کند.
              </p>
            </div>
            <div className="ad-invoice-foot">
              <span>امضای خریدار</span>
              <span>مهر و امضای فروشگاه</span>
            </div>
          </article>
        ) : (
          <Empty text="فاکتور پیدا نشد." />
        )
      ) : (
        <DataTable
          data={state.invoices}
          columns={columns}
          filename="invoices"
        />
      )}
    </>
  );
}
