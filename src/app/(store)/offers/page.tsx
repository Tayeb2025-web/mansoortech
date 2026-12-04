import { LiveOffers } from "@/components/live-store";
import { ProductGrid } from "@/components/product-card";
import { CTA } from "@/components/ui";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "پیشنهادهای ویژه لپ‌تاپ",
  "پیشنهادهای منتخب لپ‌تاپ و لوازم جانبی منصورتک را همراه با مشخصات، قیمت به افغانی و وضعیت موجودی مقایسه کنید.",
  "/offers/",
);
export default function Offers() {
  return (
    <main id="main-content" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">SMARTER CHOICES. BETTER VALUE.</span>
        <h1>
          بیشتر به دست بیاور.
          <br />
          <span>هوشمندانه هزینه کن.</span>
        </h1>
        <p>
          پیشنهادهای فعلی منصورتک؛ قیمت و موجودی از اطلاعات فروشگاه دریافت
          می‌شود.
        </p>
      </div>
      <LiveOffers />
      <div className="notice" style={{ marginTop: 50 }}>
        قیمت‌های قبلی و فعلی نمونه‌اند و پیشنهاد فروش واقعی محسوب نمی‌شوند.
      </div>
      <CTA href="/shop?max=25000&sort=price-asc" secondary>
        همه انتخاب‌های اقتصادی
      </CTA>
    </main>
  );
}
