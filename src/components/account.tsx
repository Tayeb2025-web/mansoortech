"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { cloudRequest } from "@/services/cloud.service";
import { currency } from "@/lib/products";
type CustomerOrder = {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  items: { name: string; quantity: number; price: number }[];
};
export function Account() {
  const [identity, setIdentity] = useState("");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const {
          data: { user },
          error,
        } = await getSupabase().auth.getUser();
        if (error || !user)
          throw new Error("برای مشاهده حساب و سفارش‌ها وارد شوید.");
        if (alive)
          setIdentity(
            user.email ||
              (user.phone
                ? "+" + user.phone.replace(/^\+/, "")
                : "حساب تأییدشده"),
          );
        const rows = await cloudRequest<CustomerOrder[]>("myOrders");
        if (alive) {
          setOrders(rows);
        }
      } catch (e) {
        if (alive)
          setError(e instanceof Error ? e.message : "دریافت حساب انجام نشد.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  if (loading) return <p role="status">در حال دریافت حساب…</p>;
  if (!identity)
    return (
      <div className="empty-state">
        <h1>حساب کاربری</h1>
        <p role="alert">{error}</p>
        <Link className="cta" href="/login/">
          ورود به حساب
        </Link>
      </div>
    );
  const labels: Record<string, string> = {
    new: "جدید",
    confirmed: "تأییدشده",
    preparing: "در آماده‌سازی",
    ready: "آماده ارسال",
    shipped: "ارسال‌شده",
    delivered: "تحویل‌شده",
    completed: "تکمیل‌شده",
    cancelled: "لغوشده",
  };
  return (
    <>
      <div className="page-heading">
        <h1>حساب شما</h1>
        <p dir="auto">{identity}</p>
        <button
          className="text-link"
          onClick={async () => {
            await getSupabase().auth.signOut();
            setIdentity("");
            setOrders([]);
          }}
        >
          خروج از حساب
        </button>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <h2>سفارش‌های شما</h2>
      {!orders.length && <p>سفارشی در این حساب ثبت نشده است.</p>}
      {orders.map((o) => (
        <article key={o.id} className="notice" style={{ marginBlock: 16 }}>
          <h3 dir="ltr">{o.id}</h3>
          <p>
            وضعیت: {labels[o.status] || o.status} · مبلغ: {currency(o.total)}{" "}
            افغانی
          </p>
          {o.items.map((i, n) => (
            <p key={n}>
              {i.name} · {currency(i.quantity)} عدد
            </p>
          ))}
        </article>
      ))}
    </>
  );
}
