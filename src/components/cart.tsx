"use client";
import { productPath } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { useState, useRef } from "react";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
} from "@/components/ui/icons";
import { storeService } from "@/services/cloud.service";
import { useStore } from "./store-provider";
import { currency } from "@/lib/products";
import { Price, CTA } from "./ui";
export function Cart() {
  const { cart, ready, update, total, products } = useStore();
  if (!ready) return <p>در حال بارگذاری سبد…</p>;
  if (!cart.length)
    return (
      <div className="empty-state">
        <ShoppingBag size={44} />
        <h2>همراه بعدی‌ات را انتخاب کن.</h2>
        <p>سبد خریدت هنوز خالی است.</p>
        <CTA href="/shop">کشف محصولات</CTA>
      </div>
    );
  return (
    <div className="cart-layout">
      <div className="cart-items">
        {cart.map((item) => {
          const p = products.find((x) => x.id === item.id);
          if (!p) return null;
          return (
            <article key={item.id} className="cart-item">
              <Link className="cart-image" href={productPath(p.id)}>
                <Image src={p.image} alt={p.name} fill sizes="140px" />
              </Link>
              <div className="cart-item-info">
                <span className="eyebrow">{p.brand}</span>
                <Link href={productPath(p.id)}>
                  <h2 dir="ltr">{p.name}</h2>
                </Link>
                <small>{p.condition}</small>
                <Price value={p.price} />
                <div className="quantity">
                  <button
                    aria-label={`کاهش تعداد ${p.name}`}
                    onClick={() => update(p.id, item.quantity - 1)}
                  >
                    <Minus size={15} />
                  </button>
                  <span>{currency(item.quantity)}</span>
                  <button
                    aria-label={`افزایش تعداد ${p.name}`}
                    disabled={item.quantity >= 5}
                    onClick={() => update(p.id, item.quantity + 1)}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
              <button
                className="icon-button"
                aria-label={`حذف ${p.name}`}
                onClick={() => update(p.id, 0)}
              >
                <Trash2 size={18} />
              </button>
            </article>
          );
        })}
      </div>
      <OrderSummary total={total}>
        <CTA href="/checkout">ادامه سفارش</CTA>
      </OrderSummary>
    </div>
  );
}
function OrderSummary({
  total,
  children,
}: {
  total: number;
  children: React.ReactNode;
}) {
  const { shipping } = useStore();
  return (
    <aside className="order-summary">
      <span className="eyebrow">یک قدم تا انتخاب</span>
      <h2>خلاصه سفارش</h2>
      <div>
        <span>مجموع محصولات</span>
        <span>{currency(total)} افغانی</span>
      </div>
      <div>
        <span>هزینه ارسال</span>
        <span>
          {shipping
            ? `${currency(shipping)} افغانی`
            : "نیازمند تأیید · فعلاً محاسبه نشده"}
        </span>
      </div>
      <div className="order-total">
        <span>جمع محصولات</span>
        <strong>{currency(total + shipping)} افغانی</strong>
      </div>
      {children}
      <p>
        ثبت سفارش به معنی وصول وجه نیست. مبلغ و تحویل توسط فروشگاه تأیید می‌شود.
      </p>
    </aside>
  );
}
export function Checkout() {
  const { cart, ready, total, clear } = useStore();
  const [method, setMethod] = useState("cash");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const requestKey = useRef("");
  if (success)
    return (
      <div className="empty-state success-state">
        <CheckCircle2 size={50} />
        <span className="eyebrow">ثبت سفارش</span>
        <h2>سفارش شما ثبت شد.</h2>
        <p>
          شماره سفارش: <b dir="ltr">{success}</b>
          <br />
          سفارش در سیستم فروشگاه ثبت شد و برای تأیید و هماهنگی تحویل بررسی
          می‌شود.
        </p>
        <CTA href="/shop">بازگشت به محصولات</CTA>
      </div>
    );
  if (!ready) return <p>در حال آماده‌سازی…</p>;
  if (!cart.length)
    return (
      <div className="empty-state">
        <h2>سبد خرید خالی است.</h2>
        <CTA href="/shop">انتخاب محصول</CTA>
      </div>
    );
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = String(form.get("phone") || "").replace(/[\s()+-]/g, "");
    if (!/^[0-9۰-۹٠-٩]{9,15}$/.test(phone)) {
      setError("شماره تماس معتبر وارد کن؛ بین ۹ تا ۱۵ رقم.");
      return;
    }
    if (busy) return;
    setBusy(true);
    setError("");
    if (!requestKey.current) requestKey.current = crypto.randomUUID();
    try {
      const result = await storeService.order({
        name: String(form.get("name")),
        phone,
        city: String(form.get("city")),
        address: String(form.get("address")),
        method,
        items: cart,
        code,
        key: requestKey.current,
      });
      localStorage.setItem(
        "mansoortech-order-summary",
        JSON.stringify({
          id: result.id,
          items: cart,
          total: result.total,
          method,
          createdAt: new Date().toISOString(),
          backend: "supabase",
        }),
      );
      clear();
      setSuccess(result.id);
    } catch (error) {
      setError(error instanceof Error ? error.message : "ثبت سفارش انجام نشد.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="checkout-layout">
      <div className="checkout-fields">
        <div className="notice">
          این فرم سفارش آزمایشی را در پنل محلی ثبت می‌کند. از نام و اطلاعات تماس
          ساختگی استفاده کن.
        </div>
        <h2>اطلاعات تحویل</h2>
        <div className="form-grid">
          <label>
            نام و نام خانوادگی
            <input
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              placeholder="نام گیرنده"
            />
          </label>
          <label>
            شماره تماس
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              dir="ltr"
              placeholder="07xxxxxxxx"
            />
          </label>
          <label>
            شهر / ولایت
            <input
              name="city"
              autoComplete="address-level2"
              required
              placeholder="مثلاً کابل"
            />
          </label>
          <label className="form-full">
            نشانی تحویل
            <textarea
              name="address"
              autoComplete="street-address"
              required
              maxLength={500}
              placeholder="نشانی کامل تحویل"
            />
          </label>
        </div>
        <h2>روش پرداخت</h2>
        <label
          className={`payment-option ${method === "cash" ? "selected" : ""}`}
        >
          <input
            type="radio"
            name="method"
            value="cash"
            checked={method === "cash"}
            onChange={() => setMethod("cash")}
          />
          <span>
            پرداخت حضوری درب منزل
            <small>پس از هماهنگی فروشگاه و تأیید محدوده ارسال</small>
          </span>
        </label>
        <label
          className={`payment-option ${method === "hesabpay" ? "selected" : ""}`}
        >
          <input
            type="radio"
            name="method"
            value="hesabpay"
            disabled
            checked={method === "hesabpay"}
            onChange={() => setMethod("hesabpay")}
          />
          <span>
            حساب‌پی <b dir="ltr">HesabPay</b>
            <small>گزینه نمایشی؛ اتصال درگاه و پرداخت واقعی فعال نیست</small>
          </span>
        </label>
        <a
          className="text-link"
          href="https://hesab.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          آشنایی با حساب‌پی
        </a>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </div>
      <OrderSummary total={total}>
        <label>
          کد تخفیف
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="کد اختیاری"
            dir="ltr"
          />
        </label>
        <button className="cta" type="submit" disabled={busy}>
          {busy ? "در حال ثبت…" : "ثبت سفارش آزمایشی"}
        </button>
      </OrderSummary>
    </form>
  );
}
