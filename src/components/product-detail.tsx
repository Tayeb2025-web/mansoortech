"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ShieldCheck, Truck, ShoppingBag, Check } from "@/components/ui/icons";
import { Product } from "@/lib/products";
import { useStore } from "./store-provider";
import { Price, SectionTitle } from "./ui";
import { ProductGrid } from "./product-card";
import { ProductShare } from "./product-share";
import { galleryMedia } from "@/lib/gallery-media";
import "./product-detail.css";
export function SpecificationTable({ product: p }: { product: Product }) {
  const specs =
    p.category === "laptop"
      ? [
          ["پردازنده", p.cpu],
          ["کارت گرافیک", p.gpu],
          ["حافظه رم", `${p.ram} GB`],
          ["حافظه داخلی", `${p.storage} GB SSD`],
          ["اندازه نمایشگر", `${p.screen} inch`],
          ["نمایشگر", p.resolution],
          ["وضعیت", p.condition],
          ["گارانتی", p.warranty || "شرایط گارانتی را از فروشگاه بپرسید"],
        ]
      : [
          ["اتصال", p.cpu],
          ["وضعیت", p.condition],
          ["برند", p.brand],
          ["گارانتی", p.warranty || "شرایط گارانتی را از فروشگاه بپرسید"],
        ];
  return (
    <dl className="spec-table">
      {specs.map(([label, v]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd dir={/^[a-z0-9]/i.test(v) ? "ltr" : "rtl"}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
export function ProductGallery({ product: p }: { product: Product }) {
  const [view, setView] = useState(0);
  const images = p.gallery?.length
    ? Array.from(new Set([p.image, ...p.gallery]))
    : [
        p.image,
        ...(p.category === "laptop"
          ? ["/images/hero-exploded-frame.webp"]
          : []),
      ];
  const currentImage = galleryMedia(images[view] || images[0]);
  return (
    <div className="product-gallery">
      <div
        className={`gallery-main ${p.use === "gaming" && view === 0 ? "gallery-dark" : ""}`}
      >
        <Image
          src={currentImage.src}
          className={
            currentImage.transparent ? "gallery-image-cutout" : undefined
          }
          alt={
            view === 0
              ? `تصویر محصول ${p.name}`
              : `نمای ${view + 1} از ${p.name}`
          }
          fill
          priority
          sizes="(max-width:800px) 88vw, (max-width:1500px) 46vw, 650px"
        />
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs">
          {images.map((src, i) => (
            <button
              key={src}
              aria-label={i === 0 ? "نمای محصول" : `نمای ${i + 1} محصول`}
              aria-pressed={view === i}
              onClick={() => setView(i)}
              className={view === i ? "active" : ""}
            >
              <Image
                src={galleryMedia(src).src}
                className={
                  galleryMedia(src).transparent
                    ? "gallery-image-cutout"
                    : undefined
                }
                alt=""
                width={100}
                height={70}
              />
              <span>{i === 0 ? "نمای محصول" : `نمای ${i + 1}`}</span>
            </button>
          ))}
        </div>
      )}

      <p className="sample-note">
        تصاویر با هوش مصنوعی تولید شده‌اند و عکس واقعی این دستگاه نیستند.
      </p>
    </div>
  );
}
export function ProductDetail({
  product: p,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { add } = useStore();
  return (
    <>
      <div className="product-detail-top">
        <ProductGallery product={p} />
        <div className="product-purchase">
          <span className="eyebrow" dir="ltr">
            {p.brand} / CURATED BY MANSOORTECH
          </span>
          <div className="product-title-row">
            <h1 dir="ltr">{p.name}</h1>
            <ProductShare key={p.id} productId={p.id} productName={p.name} />
          </div>
          <p className="product-summary">{p.description}</p>
          <div className="detail-price">
            <Price value={p.price} old={p.oldPrice} />
            <div className="product-availability">
              <span className="condition-chip">
                <Check size={14} />
                {p.condition}
              </span>
              <span className={`stock ${!p.available ? "out-of-stock" : ""}`}>
                <i />
                {p.available ? "موجود" : "فعلاً ناموجود"}
              </span>
            </div>
          </div>
          {p.category === "laptop" && (
            <div className="quick-specs">
              <div>
                <span>پردازنده</span>
                <strong dir="ltr">{p.cpu.split(" · ")[0]}</strong>
              </div>
              <div>
                <span>رم</span>
                <strong dir="ltr">{p.ram} GB</strong>
              </div>
              <div>
                <span>حافظه</span>
                <strong dir="ltr">{p.storage} GB SSD</strong>
              </div>
              <div>
                <span>نمایشگر</span>
                <strong dir="ltr">{p.screen}”</strong>
              </div>
            </div>
          )}
          <div className="product-action-row">
            <div className="product-actions">
              <span className="product-action-price">
                <Price value={p.price} />
              </span>
              <button
                className="cta purchase-button"
                disabled={!p.available}
                onClick={() => add(p)}
              >
                <ShoppingBag size={19} />
                {p.available ? "افزودن به سبد خرید" : "فعلاً ناموجود"}
              </button>
            </div>
            <Link href="/contact" className="text-link product-consultation">
              برای انتخاب، مشاوره بگیر
            </Link>
          </div>
          <p className="config-note">
            برای پیکربندی متفاوت، <Link href="/custom-build">درخواست بده</Link>.
          </p>
          <div className="purchase-assurances">
            <Link href="/support">
              <ShieldCheck size={21} />
              <span>
                گارانتی لپ‌تاپ
                <small>{p.warranty || "شرایط را از فروشگاه بپرسید"}</small>
              </span>
            </Link>
            <Link href="/support#delivery">
              <Truck size={21} />
              <span>
                ارسال در افغانستان
                <small>محدوده و هزینه نیازمند تأیید است</small>
              </span>
            </Link>
          </div>
          <p className="sample-note">
            پرداخت آنلاین هنوز فعال نیست؛ سفارش با پرداخت هنگام تحویل ثبت
            می‌شود.
          </p>
        </div>
      </div>
      <section className="spec-section">
        <SectionTitle
          eyebrow="جزئیات، شفاف و دقیق"
          title="پیش از انتخاب، بشناس."
        />
        <SpecificationTable product={p} />
      </section>
      <section className="related-section">
        <SectionTitle
          eyebrow="انتخاب‌های دیگر"
          title="شاید این، همراه تو باشد."
          href="/shop"
        />
        <ProductGrid items={related} />
      </section>
    </>
  );
}
