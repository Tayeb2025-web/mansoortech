import { Suspense } from "react";
import { Catalog } from "@/components/catalog";
import { ProductGrid } from "@/components/product-card";
import { getPublicProducts } from "@/lib/public-catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "خرید لپ‌تاپ و لوازم جانبی",
  "مقایسه لپ‌تاپ‌های Dell، HP، Apple و Lenovo؛ جستجو بر اساس برند، قیمت، رم، حافظه و نمایشگر در فروشگاه منصورتک افغانستان.",
  "/shop/",
);
export default async function Shop() {
  const products = await getPublicProducts();
  return (
    <main id="main-content" className="page-shell catalog-page">
      <div className="page-heading">
        <span className="eyebrow">THE CURATED COLLECTION / مجموعه منتخب</span>
        <h1>
          همراه بعدی تو،
          <br />
          <span>همین‌جاست.</span>
        </h1>
        <p>
          از برندهای معتبر، برای نیاز واقعی تو. قیمت‌ها به افغانی و آزمایشی‌اند.
        </p>
      </div>
      <Suspense fallback={<ProductGrid items={products} />}>
        <Catalog />
      </Suspense>
    </main>
  );
}
