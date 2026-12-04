"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useStore } from "./store-provider";
import { ProductDetail } from "./product-detail";
import { ProductGrid } from "./product-card";
import { productPath } from "@/lib/seo";

import { ImageCard } from "./ui/image-card";
import { ArrowUpLeft } from "lucide-react";
export const productHref = productPath;
export function LiveProduct() {
  const params = useSearchParams();
  return <ProductView id={params.get("id") || ""} />;
}
export function ProductView({ id }: { id: string }) {
  const { products, loading, error } = useStore();
  const product = products.find((p) => p.id === id);
  useEffect(() => {
    if (product) document.title = `${product.brand} ${product.name} | منصورتک`;
  }, [product]);
  if (loading) return <p role="status">در حال دریافت محصول…</p>;
  if (!product)
    return (
      <div className="empty-state">
        <h1>{error ? "دریافت محصول انجام نشد." : "محصول پیدا نشد."}</h1>
        <Link className="cta" href="/shop">
          بازگشت به محصولات
        </Link>
      </div>
    );
  return (
    <>
      <div className="breadcrumb">
        <Link href="/">خانه</Link>
        <span>/</span>
        <Link href="/shop">محصولات</Link>
        <span>/</span>
        <span dir="ltr">{product.name}</span>
      </div>

      <ProductDetail
        product={product}
        related={products
          .filter((p) => p.id !== id && p.category === product.category)
          .slice(0, 3)}
      />
    </>
  );
}
export function LiveOffers() {
  const { products } = useStore();
  return <ProductGrid items={products.filter((p) => p.oldPrice)} />;
}
export function LiveBrands() {
  const { brands } = useStore();
  return (
    <div className="brands-page-grid">
      {[...brands]
        .sort((a, b) => Number(a.position) - Number(b.position))
        .map((b) =>
          b.image ? (
            <ImageCard
              key={b.id}
              image={String(b.image)}
              alt={String(b.name)}
              className="brand-feature"
              sizes="(max-width:800px) 90vw, 45vw"
            >
              <Link
                href={"/shop?brand=" + encodeURIComponent(String(b.name))}
                className="brand-feature-link"
              >
                <span className="brand-card-index" dir="ltr">
                  THE COLLECTION / {String(b.name).toUpperCase()}
                </span>
                <div className="image-card-content">
                  <h2 dir="ltr">{String(b.name)}</h2>
                  <p>{String(b.description)}</p>
                  <span className="category-cta">
                    کشف محصولات این برند <ArrowUpLeft size={18} />
                  </span>
                </div>
              </Link>
            </ImageCard>
          ) : (
            <article key={b.id} className="cms-section">
              <Link href={"/shop?brand=" + encodeURIComponent(String(b.name))}>
                <h2>{String(b.name)}</h2>
              </Link>
              <p>{String(b.description || "")}</p>
            </article>
          ),
        )}
    </div>
  );
}
