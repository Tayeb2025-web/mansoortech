"use client";
import { useCallback, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "@/components/ui/icons";
import Link from "next/link";
import { currency, Product } from "@/lib/products";
import { useStore } from "./store-provider";
import { ProductGrid } from "./product-card";
export function Catalog({ items }: { items?: Product[] }) {
  const { products } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [mobileFilters, setMobileFilters] = useState(false);
  const value = useCallback((key: string) => params.get(key) || "", [params]);
  const set = (key: string, v: string) => {
    const next = new URLSearchParams(params.toString());
    if (v) next.set(key, v);
    else next.delete(key);
    router.replace(`/shop?${next.toString()}`, { scroll: false });
  };
  const filtered = useMemo(() => {
    let result = products.filter(
      (p) =>
        (!value("q") ||
          `${p.brand} ${p.name} ${p.cpu} ${p.description}`
            .toLowerCase()
            .includes(value("q").toLowerCase())) &&
        (!value("brand") || p.brand === value("brand")) &&
        (!value("category") || p.category === value("category")) &&
        (!value("use") || p.use === value("use")) &&
        (!value("ram") || p.ram === Number(value("ram"))) &&
        (!value("screen") ||
          (value("screen") === "small"
            ? p.screen > 0 && p.screen <= 14
            : p.screen > 14)) &&
        (!value("max") || p.price <= Number(value("max"))) &&
        (!value("min") || p.price >= Number(value("min"))) &&
        (!value("cpu") ||
          p.cpu.toLowerCase().includes(value("cpu").toLowerCase())) &&
        (!value("gpu") || p.gpu.includes(value("gpu"))) &&
        (!value("storage") || p.storage === Number(value("storage"))) &&
        (!value("resolution") ||
          p.resolution.startsWith(value("resolution"))) &&
        (!value("refresh") || p.resolution.includes(`${value("refresh")}Hz`)) &&
        (!value("condition") ||
          (value("condition") === "used"
            ? p.condition.startsWith("دست")
            : p.condition.startsWith("نو"))) &&
        (!value("stock") || p.available),
    );
    if (value("sort") === "price-asc") result.sort((a, b) => a.price - b.price);
    if (value("sort") === "price-desc")
      result.sort((a, b) => b.price - a.price);
    if (value("sort") === "newest") result.reverse();
    return result;
  }, [value, products]);
  const active = Array.from(params.entries()).filter(([k]) => k !== "sort");
  const select = (key: string, label: string, options: [string, string][]) => (
    <label className="filter-field">
      {label}
      <select
        aria-label={label}
        value={value(key)}
        onChange={(e) => set(key, e.target.value)}
      >
        <option value="">همه</option>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      <div className="catalog-search">
        <Search size={22} />
        <input
          aria-label="جستجوی نام و مشخصات"
          placeholder="نام محصول، برند یا مشخصات را جستجو کن…"
          value={value("q")}
          onChange={(e) => set("q", e.target.value)}
        />
        {value("q") && (
          <button
            className="icon-button"
            aria-label="پاک کردن جستجو"
            onClick={() => set("q", "")}
          >
            <X size={18} />
          </button>
        )}
      </div>
      <div className="catalog-tabs">
        {[
          ["", "همه محصولات"],
          ["laptop", "لپ‌تاپ‌ها"],
          ["accessory", "لوازم جانبی"],
        ].map(([v, t]) => (
          <button
            key={t}
            type="button"
            aria-pressed={value("category") === v}
            className={value("category") === v ? "active" : ""}
            onClick={() => set("category", v)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="catalog-toolbar">
        <span>{currency(filtered.length)} انتخاب برای تو</span>
        <button
          className="filter-toggle"
          onClick={() => setMobileFilters(!mobileFilters)}
        >
          <SlidersHorizontal size={18} /> فیلترها
        </button>
        <label>
          مرتب‌سازی{" "}
          <select
            aria-label="مرتب‌سازی محصولات"
            value={value("sort")}
            onChange={(e) => set("sort", e.target.value)}
          >
            <option value="">منتخب منصورتک</option>
            <option value="price-asc">کمترین قیمت</option>
            <option value="price-desc">بیشترین قیمت</option>
            <option value="newest">تازه‌ترین‌ها</option>
          </select>
        </label>
      </div>
      <div className="catalog-layout">
        <aside
          className={`catalog-filters ${mobileFilters ? "filters-open" : ""}`}
          aria-label="فیلتر محصولات"
        >
          <div className="filter-heading">
            <h2>انتخاب دقیق‌تر</h2>
            <button onClick={() => router.replace("/shop", { scroll: false })}>
              پاک کردن
            </button>
          </div>
          {select("brand", "برند", Array.from(new Set(products.map(p => p.brand))).sort().map(brand => [brand, brand]))}
          {select("use", "برای چه کاری؟", [
            ["everyday", "روزمره و دانشجویی"],
            ["developer", "کار و برنامه‌نویسی"],
            ["gaming", "گیمینگ"],
            ["creator", "طراحی و تولید محتوا"],
          ])}
          <label className="filter-field">
            حداکثر قیمت{" "}
            <span>{currency(Number(value("max") || 65000))} افغانی</span>
            <input
              aria-label="حداکثر قیمت"
              type="range"
              min="1000"
              max="65000"
              step="500"
              value={value("max") || 65000}
              onChange={(e) => set("max", e.target.value)}
            />
          </label>
          {select("ram", "حافظه رم", Array.from(new Set(products.map(p=>p.ram).filter(Boolean))).sort((a,b)=>a-b).map(ram=>[String(ram),`${currency(ram)} گیگابایت`]))}
          {select("screen", "اندازه نمایشگر", [
            ["small", "۱۴ اینچ و کوچک‌تر"],
            ["large", "بزرگ‌تر از ۱۴ اینچ"],
          ])}
          {select("storage", "حافظه SSD", Array.from(new Set(products.map(p=>p.storage).filter(Boolean))).sort((a,b)=>a-b).map(storage=>[String(storage),`${currency(storage)} گیگابایت`]))}
          <details className="extra-filters">
            <summary>فیلترهای بیشتر</summary>
            <label className="filter-field">
              حداقل قیمت (افغانی)
              <input
                aria-label="حداقل قیمت"
                type="number"
                min="0"
                max="65000"
                step="500"
                value={value("min")}
                placeholder="۰"
                onChange={(e) => set("min", e.target.value)}
              />
            </label>
            {select("cpu", "پردازنده", [
              ["i5", "Intel Core i5"],
              ["i7", "Intel Core i7"],
              ["Ryzen", "AMD Ryzen"],
              ["M1", "Apple M1"],
            ])}
            {select("gpu", "گرافیک", [
              ["Intel", "Intel"],
              ["NVIDIA", "NVIDIA"],
              ["Apple", "Apple"],
            ])}
            {select("resolution", "وضوح نمایشگر", [
              ["Full HD", "Full HD"],
              ["Retina", "Retina"],
            ])}
            {select("refresh", "نرخ نوسازی", [
              ["60", "۶۰ هرتز"],
              ["165", "۱۶۵ هرتز"],
            ])}
            {select("condition", "وضعیت دستگاه", [
              ["used", "دست‌دوم"],
              ["new", "نو"],
            ])}
          </details>
          <label className="check-field">
            <input
              type="checkbox"
              checked={value("stock") === "1"}
              onChange={(e) => set("stock", e.target.checked ? "1" : "")}
            />
            فقط محصولات موجود
          </label>
          <div className="filter-consult">
            <span className="eyebrow">نیاز به راهنمایی داری؟</span>
            <p>
              از نیاز تو شروع می‌کنیم،
              <br />
              به انتخاب درست می‌رسیم.
            </p>
            <Link href="/contact">
              درخواست مشاوره
            </Link>
          </div>
        </aside>
        <div className="catalog-results">
          {active.length > 0 && (
            <div className="active-filters">
              <span>فیلترهای فعال:</span>
              {active.map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => set(k, "")}
                  aria-label={`حذف فیلتر ${k}`}
                >
                  <b>
                    {(
                      {
                        q: "جستجو",
                        brand: "برند",
                        category: "نوع",
                        use: "کاربرد",
                        ram: "رم",
                        screen: "نمایشگر",
                        max: "قیمت تا",
                        min: "قیمت از",
                        cpu: "پردازنده",
                        gpu: "گرافیک",
                        storage: "حافظه",
                        resolution: "وضوح",
                        refresh: "نرخ نوسازی",
                        condition: "وضعیت",
                        stock: "موجودی",
                      } as Record<string, string>
                    )[k] || k}
                  </b>
                  <span>
                    {(
                      {
                        laptop: "لپ‌تاپ",
                        accessory: "لوازم جانبی",
                        gaming: "گیمینگ",
                        developer: "برنامه‌نویسی",
                        creator: "خلاقانه",
                        everyday: "روزمره",
                        small: "تا ۱۴ اینچ",
                        large: "بیش از ۱۴ اینچ",
                        used: "دست‌دوم",
                        new: "نو",
                      } as Record<string, string>
                    )[v] || v}
                  </span>
                  <X size={13} />
                </button>
              ))}
            </div>
          )}
          {filtered.length ? (
            <ProductGrid items={filtered} />
          ) : (
            <div className="empty-state">
              <Search size={40} />
              <h2>این انتخاب هنوز در مجموعه نیست.</h2>
              <p>
                فیلترها را تغییر بده یا برای پیشنهاد مناسب با ما گفت‌وگو کن.
              </p>
              <button
                className="cta"
                onClick={() => router.replace("/shop", { scroll: false })}
              >
                نمایش همه محصولات
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
