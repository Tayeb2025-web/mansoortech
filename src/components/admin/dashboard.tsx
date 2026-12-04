"use client";
import { AdminLink as Link } from "./routing";
import Image from "next/image";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpLeft,
  ShoppingBag,
  Wallet,
  Package,
  TrendingUp,
  ArrowLeft,
  Clock3,
  Plus,
  Monitor,
} from "lucide-react";
import { useAdmin } from "./provider";
import { Badge, date, Heading, money, number } from "./shared";
import { canRead, canWrite } from "@/lib/admin-config";
const localDay = (value: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kabul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
export function Dashboard() {
  const { state, session } = useAdmin();
  const [range, setRange] = useState(7);
  if (!state) return null;
  const today = localDay(new Date().toISOString());
  const active = state.orders.filter((o) => o.status !== "cancelled");
  const salesToday = active
    .filter((o) => localDay(o.createdAt) === today)
    .reduce((s, o) => s + o.total, 0);
  const pending = state.orders.filter(
    (o) => !["completed", "cancelled", "delivered"].includes(o.status),
  ).length;
  const stock = state.products.reduce((s, p) => s + (p.availableCount || 0), 0);
  const cutoff = Date.now() - range * 86400000;
  const period = active.filter((o) => Date.parse(o.createdAt) >= cutoff);
  const revenue = period.reduce((s, o) => s + o.total - o.shipping, 0);
  const profit = period.reduce(
    (s, o) =>
      s +
      o.items.reduce(
        (n, i) =>
          n + i.price * i.quantity - (i.costTotal ?? i.cost * i.quantity),
        0,
      ) -
      o.discount,
    0,
  );
  const refunds = state.refunds
    .filter((r) => Date.parse(r.createdAt) >= cutoff)
    .reduce((s, r) => s + r.amount, 0);
  const chart = Array.from({ length: range }, (_, i) => {
    const d = new Date(Date.now() - (range - i - 1) * 86400000);
    const key = localDay(d.toISOString());
    const orders = active.filter((o) => localDay(o.createdAt) === key);
    return {
      label: new Intl.DateTimeFormat("fa-AF", {
        timeZone: "Asia/Kabul",
        month: "short",
        day: "numeric",
      }).format(d),
      sales: orders.reduce((s, o) => s + o.total, 0),
      cost: orders.reduce(
        (s, o) =>
          s +
          o.items.reduce(
            (n, item) => n + (item.costTotal ?? item.cost * item.quantity),
            0,
          ),
        0,
      ),
    };
  });
  const brands = Object.entries(
    period.reduce<Record<string, number>>((acc, o) => {
      o.items.forEach((i) => {
        const brand =
          state.products.find((p) => p.id === i.productId)?.brand ||
          i.name.split(" ")[0];
        acc[brand] = (acc[brand] || 0) + i.price * i.quantity;
      });
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const cards = [
    {
      title: "فروش امروز",
      value: money(salesToday),
      sub: `${number(active.filter((o) => localDay(o.createdAt) === today).length)} سفارش ثبت‌شده`,
      icon: Wallet,
      href: "orders",
    },
    {
      title: "سفارش‌های در جریان",
      value: number(pending),
      sub: "از تأیید تا تحویل",
      icon: ShoppingBag,
      href: "orders",
    },
    {
      title: "موجودی آماده فروش",
      value: number(stock),
      sub: `${number(state.products.length)} پیکربندی محصول`,
      icon: Package,
      href: "inventory",
    },
    {
      title: `سود ناخالص ${number(range)} روز`,
      value: money(profit - refunds),
      sub: "فروش منهای بهای کالا و بازپرداخت",
      icon: TrendingUp,
      href: "accounting",
    },
  ];
  return (
    <>
      <Heading
        title="یک نگاه، به امروز فروشگاه."
        description={`خوش آمدید، ${session.name}. همه‌چیز برای یک روز منظم آماده است.`}
      >
        {canWrite(session.role, "products") && (
          <Link className="ad-button" href="/adminpanel/products/create">
            <Plus size={17} />
            محصول جدید
          </Link>
        )}
      </Heading>
      <div className="ad-welcome-banner">
        <div>
          <span className="ad-pill">
            <span />
            منصورتک، در یک نگاه
          </span>
          <h2>
            انتخاب‌های بهتر،
            <br />
            از اینجا شروع می‌شوند.
          </h2>
          <p>جریان فروش و نیاز مشتریان را کنار هم ببینید.</p>
          <Link
            href={
              canRead(session.role, "requests")
                ? "/adminpanel/requests"
                : "/adminpanel/notifications"
            }
          >
            پیگیری کارهای امروز <ArrowLeft size={17} />
          </Link>
        </div>
        <div className="ad-banner-visual">
          <div className="ad-banner-orbit" />
          <Monitor size={94} strokeWidth={1} />
          <span>POWER TO MOVE FORWARD</span>
        </div>
        <div className="ad-banner-micro">
          <Clock3 size={17} />
          <span>زمان محلی کابل</span>
          <b>{date(new Date().toISOString())}</b>
        </div>
      </div>
      <div className="ad-stats-grid">
        {cards.map((c) => (
          <Link
            key={c.title}
            href={
              canRead(session.role, c.href)
                ? `/adminpanel/${c.href}`
                : "/adminpanel/dashboard"
            }
            className="ad-stat"
          >
            <div>
              <span>{c.title}</span>
              <c.icon size={20} />
            </div>
            <strong>{c.value}</strong>
            <p>
              {c.sub}
              <ArrowUpLeft size={15} />
            </p>
          </Link>
        ))}
      </div>
      <div className="ad-dashboard-grid">
        <section className="ad-card ad-sales-chart">
          <div className="ad-section-header">
            <div>
              <h2>روند فروش</h2>
              <p>مبلغ سفارش‌ها و بهای کالا در دوره انتخابی</p>
            </div>
            <div className="ad-segments">
              {[7, 30, 90].map((n) => (
                <button
                  className={range === n ? "active" : ""}
                  key={n}
                  onClick={() => setRange(n)}
                >
                  {number(n)} روز
                </button>
              ))}
            </div>
          </div>
          <div className="ad-chart-summary">
            <strong>{money(revenue)}</strong>
            <span>
              <i />
              فروش
            </span>
            <span>
              <i className="muted" />
              بهای کالا
            </span>
          </div>
          <div className="ad-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chart}
                margin={{ top: 10, right: 8, left: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="ad-sales-fill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#247556" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#247556" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 5"
                  vertical={false}
                  stroke="var(--ad-line)"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={32}
                  tick={{ fontSize: 10, fill: "var(--ad-muted)" }}
                />
                <YAxis
                  width={55}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => number(v / 1000) + "k"}
                  tick={{ fontSize: 10, fill: "var(--ad-muted)" }}
                />
                <Tooltip
                  formatter={(v, name) => [
                    money(Number(v)),
                    name === "sales" ? "فروش" : "بهای کالا",
                  ]}
                  contentStyle={{
                    background: "var(--ad-surface)",
                    border: "1px solid var(--ad-line)",
                    borderRadius: 12,
                    fontSize: 12,
                    color: "var(--ad-ink)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  isAnimationActive={false}
                  stroke="#287b59"
                  strokeWidth={2.5}
                  fill="url(#ad-sales-fill)"
                />
                <Area
                  type="monotone"
                  dataKey="cost"
                  isAnimationActive={false}
                  stroke="#b5c6b5"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="ad-card ad-today-card">
          <div className="ad-section-header">
            <div>
              <h2>صف کارهای امروز</h2>
              <p>کارهایی که توجه شما را می‌خواهند</p>
            </div>
            <span className="ad-soft-icon">
              <Clock3 size={20} />
            </span>
          </div>
          {[
            {
              name: "سفارش‌های جدید",
              value: state.orders.filter((o) => o.status === "new").length,
              href: "orders",
            },
            {
              name: "پرداخت‌های در انتظار",
              value: state.payments.filter((p) => p.status === "pending")
                .length,
              href: "payments",
            },
            {
              name: "درخواست‌های مشاوره",
              value:
                state.entities.requests?.filter((r) => r.status === "new")
                  .length || 0,
              href: "requests",
            },
            {
              name: "دستگاه‌های منتظر تست",
              value: state.devices.filter((d) => d.status === "testing").length,
              href: "inventory",
            },
            {
              name: "پرونده‌های خدمات",
              value:
                state.entities["service-cases"]?.filter(
                  (r) => r.status !== "closed",
                ).length || 0,
              href: "service-cases",
            },
          ]
            .filter((r) => canRead(session.role, r.href))
            .map((r) => (
              <Link
                key={r.href}
                href={`/adminpanel/${r.href}`}
                className="ad-task-row"
              >
                <span>{r.name}</span>
                <b>{number(r.value)}</b>
                <ArrowUpLeft size={16} />
              </Link>
            ))}
          <div className="ad-small-note">
            این آمار از داده‌های ثبت‌شده در سیستم فروشگاه محاسبه می‌شود.
          </div>
        </section>
      </div>
      <div className="ad-dashboard-grid">
        <section className="ad-card">
          <div className="ad-section-header">
            <div>
              <h2>سفارش‌های اخیر</h2>
              <p>آخرین انتخاب‌های ثبت‌شده</p>
            </div>
            {canRead(session.role, "orders") && (
              <Link className="ad-text-button" href="/adminpanel/orders">
                همه سفارش‌ها <ArrowUpLeft size={15} />
              </Link>
            )}
          </div>
          <div className="ad-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>سفارش / مشتری</th>
                  <th>محصول</th>
                  <th>مبلغ</th>
                  <th>وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {state.orders.slice(0, 5).map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link
                        className="ad-cell-title"
                        href={`/adminpanel/orders/${o.id}`}
                      >
                        {o.name}
                      </Link>
                      <small className="ad-cell-sub" dir="ltr">
                        {o.id}
                      </small>
                    </td>
                    <td>
                      <div className="ad-mini-product">
                        <Image
                          src={o.items[0].image}
                          width={38}
                          height={34}
                          alt=""
                        />
                        <span dir="ltr">{o.items[0].name}</span>
                      </div>
                    </td>
                    <td className="ad-nowrap">{money(o.total)}</td>
                    <td>
                      <Badge value={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!state.orders.length && (
            <p className="ad-small-note">
              دسترسی یا سفارشی برای نمایش در این نقش وجود ندارد.
            </p>
          )}
        </section>
        <section className="ad-card">
          <div className="ad-section-header">
            <div>
              <h2>انتخاب‌های محبوب</h2>
              <p>سهم برندها از فروش دوره</p>
            </div>
            <span className="ad-soft-icon">
              <TrendingUp size={20} />
            </span>
          </div>
          <div className="ad-brand-ranking">
            {brands.slice(0, 5).map(([brand, amount], i) => (
              <div key={brand}>
                <div>
                  <span className="ad-rank">{number(i + 1)}</span>
                  <strong dir="ltr">{brand}</strong>
                  <small>{money(amount)}</small>
                </div>
                <div className="ad-progress">
                  <span
                    style={{
                      width: `${(amount / (brands[0]?.[1] || 1)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
            {!brands.length && <p>هنوز فروشی ثبت نشده است.</p>}
          </div>
        </section>
      </div>
    </>
  );
}
