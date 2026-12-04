"use client";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Printer } from "lucide-react";
import { AdminLink } from "./routing";
import { useAdmin } from "./provider";
import { Empty, Heading, money, number } from "./shared";
import { statusLabels } from "@/lib/admin-config";
import type { Order, AdminState } from "@/types/admin";
import "./packing-labels.css";
function Sheets({
  orders,
  state,
  perPage,
  items,
}: {
  orders: Order[];
  state: AdminState;
  perPage: number;
  items: boolean;
}) {
  const pages = Array.from(
    { length: Math.ceil(orders.length / perPage) },
    (_, page) => orders.slice(page * perPage, (page + 1) * perPage),
  );
  return (
    <>
      {pages.map((page, index) => (
        <section
          key={index}
          className={`packing-sheet packing-${perPage}`}
          aria-label={`برگه ${index + 1}`}
        >
          {page.map((o) => (
            <article key={o.id} className="packing-label" data-order-id={o.id}>
              <header>
                <strong>{state.settings.storeName}</strong>
                <span dir="ltr">{o.id}</span>
              </header>
              <h2>{o.name}</h2>
              <div className="packing-phone">
                <span>تلفن گیرنده</span>
                <strong dir="ltr">{o.phone}</strong>
              </div>
              <p className="packing-address">
                <b>{o.city}</b>
                <br />
                {o.address}
              </p>
              {items && (
                <div className="packing-items">
                  <b>
                    اقلام بسته (
                    {number(o.items.reduce((sum, i) => sum + i.quantity, 0))}):
                  </b>
                  <ul>
                    {o.items.map((item, i) => (
                      <li key={i}>
                        <span>{item.name}</span>
                        <b>× {number(item.quantity)}</b>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <footer>
                <span>{statusLabels[o.method] || o.method}</span>
                <strong>مبلغ سفارش: {money(o.total)}</strong>
              </footer>
              {o.status === "cancelled" && (
                <b className="packing-cancelled">سفارش لغوشده</b>
              )}
              {state.settings.contact && (
                <small>
                  تماس فروشگاه: <span dir="ltr">{state.settings.contact}</span>
                </small>
              )}
            </article>
          ))}
        </section>
      ))}
    </>
  );
}
export function PackingLabels() {
  const { state, session } = useAdmin(),
    params = useSearchParams();
  const [perPage, setPerPage] = useState(4),
    [items, setItems] = useState(true),
    [mounted, setMounted] = useState(false),
    [overflow, setOverflow] = useState(false);
  const ids = params.get("ids")?.split(",").filter(Boolean);
  const orders =
    state?.orders.filter((o) =>
      ids
        ? ids.includes(o.id)
        : !["cancelled", "completed", "delivered"].includes(o.status),
    ) || [];
  useEffect(() => {
    setMounted(true);
    return () => document.body.classList.remove("packing-mode");
  }, []);
  useEffect(() => {
    document.body.classList.add("packing-mode");
    const check = () =>
      setOverflow(
        Array.from(
          document.querySelectorAll(".packing-preview .packing-label"),
        ).some((el) => el.scrollHeight > el.clientHeight + 1),
      );
    document.fonts.ready.then(check);
    const timer = setTimeout(check, 150);
    return () => clearTimeout(timer);
  }, [state, perPage, items, params]);
  if (!state) return null;
  if (session.role === "analyst")
    return <Empty text="دسترسی چاپ اطلاعات گیرندگان برای این نقش فعال نیست." />;
  return (
    <>
      <Heading
        title="برچسب بسته‌بندی سفارش‌ها"
        description="کاغذ A4، اندازه واقعی ۱۰۰٪، بدون سربرگ و پابرگ مرورگر؛ خط‌چین‌ها راهنمای برش‌اند."
      >
        <AdminLink href="/adminpanel/orders" className="ad-button secondary">
          بازگشت به سفارش‌ها
        </AdminLink>
        <button
          className="ad-button"
          disabled={!orders.length || overflow}
          onClick={async () => {
            await document.fonts.ready;
            window.print();
          }}
        >
          <Printer size={16} />
          چاپ برچسب‌ها
        </button>
      </Heading>
      <div className="ad-card packing-controls">
        <label>
          تعداد برچسب در هر A4{" "}
          <select
            aria-label="تعداد برچسب در هر A4"
            value={perPage}
            onChange={(e) => setPerPage(Number(e.target.value))}
          >
            <option value={4}>۴ برچسب بزرگ</option>
            <option value={6}>۶ برچسب کوچک</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={items}
            onChange={(e) => setItems(e.target.checked)}
          />
          نمایش اقلام سفارش
        </label>
        <span>
          {number(orders.length)} سفارش ·{" "}
          {number(Math.ceil(orders.length / perPage))} برگه
        </span>
      </div>
      {overflow && (
        <p className="ad-error" role="alert">
          متن یکی از برچسب‌ها در کادر جا نمی‌شود. حالت ۴ برچسب بزرگ را انتخاب
          کنید یا نمایش اقلام را بردارید تا اطلاعات هنگام چاپ قطع نشوند.
        </p>
      )}
      {orders.length ? (
        <div className="packing-preview">
          <Sheets
            orders={orders}
            state={state}
            perPage={perPage}
            items={items}
          />
        </div>
      ) : (
        <Empty text="از فهرست سفارش‌ها، سفارش‌های موردنظر را انتخاب کنید. سفارش فعالی برای چاپ وجود ندارد." />
      )}
      {mounted &&
        createPortal(
          <div id="packing-print" dir="rtl">
            <Sheets
              orders={orders}
              state={state}
              perPage={perPage}
              items={items}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
