"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ShoppingBag, Check } from "@/components/ui/icons";
import { Product } from "@/lib/products";
import { Price } from "./ui";
import { useStore } from "./store-provider";
import { ImageCard } from "./ui/image-card";
import { productPath } from "@/lib/seo";
import { galleryMedia } from "@/lib/gallery-media";

export function ProductCard({ product: p }: { product: Product }) {
  const { add } = useStore();
  const reduced = useReducedMotion();
  return (
    <ImageCard
      image={p.use === "gaming" ? galleryMedia(p.image).src : p.image}
      alt={`تصویر تولیدشده نمونه برای ${p.name}`}
      className="product-card"
    >
      <Link
        href={productPath(p.id)}
        className="product-image"
        aria-label={`مشاهده ${p.name}`}
      >
        <span className="product-condition">{p.condition}</span>
      </Link>
      <div className="product-info image-card-content">
        <div className="product-kicker">
          <span className="product-brand latin" dir="ltr">
            {p.brand}
          </span>
          {p.badge && (
            <span className="product-badge">
              <Check size={12} />
              {p.badge}
            </span>
          )}
        </div>
        <Link href={productPath(p.id)}>
          <h3 dir="ltr">{p.name}</h3>
        </Link>
        <p className="product-specs" dir="ltr">
          {p.cpu.split(" · ")[0]}
        </p>
        {p.category === "laptop" && (
          <div className="card-spec-pills" dir="ltr">
            <span>
              {p.ram} GB <small>RAM</small>
            </span>
            <span>
              {p.storage} GB <small>SSD</small>
            </span>
            <span>
              {p.screen}” <small>DISPLAY</small>
            </span>
          </div>
        )}
        <div className="product-bottom">
          <Price value={p.price} old={p.oldPrice} />
          <span className={`stock ${!p.available ? "out-of-stock" : ""}`}>
            <i />
            {p.available ? "موجود · نمایشی" : "فعلاً ناموجود"}
          </span>
        </div>
        <motion.button
          onClick={() => add(p)}
          disabled={!p.available}
          className="card-purchase"
          whileTap={reduced ? undefined : { scale: 0.98 }}
          aria-label={`افزودن ${p.name} به سبد خرید`}
        >
          <ShoppingBag size={17} />
          {p.available ? "افزودن به سبد خرید" : "فعلاً ناموجود"}
        </motion.button>
      </div>
    </ImageCard>
  );
}
export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
