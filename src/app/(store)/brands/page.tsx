import { LiveBrands } from "@/components/live-store";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "برندهای لپ‌تاپ",
  "کشف لپ‌تاپ‌ها و لوازم جانبی برندهای Apple، Dell، HP و Lenovo و مقایسه محصولات هر برند در منصورتک.",
  "/brands/",
);
export default function Brands() {
  return (
    <main id="main-content" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">FAMILIAR NAMES. NEW POSSIBILITIES.</span>
        <h1>
          برندهای آشنا.
          <br />
          <span>انتخاب‌های تازه.</span>
        </h1>
        <p>انتخاب محصول از برندهای فعال فروشگاه.</p>
      </div>
      <LiveBrands />
    </main>
  );
}
