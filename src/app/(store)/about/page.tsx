import Image from "next/image";
import { CTA } from "@/components/ui";
import { CardSurface } from "@/components/ui/card-surface";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "درباره منصورتک",
  "با منصورتک آشنا شوید؛ انتخاب لپ‌تاپ‌های اقتصادی از برندهای معتبر برای کاربران، برنامه‌نویسان و گیمرها در افغانستان.",
  "/about/",
);
export default function About() {
  return (
    <main id="main-content" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">MANSOORTECH / داستان یک انتخاب</span>
        <h1>
          قدرت برای پیشرفت.
          <br />
          <span>تخصص برای انتخاب.</span>
        </h1>
      </div>
      <div className="editorial-lead">
        <div>
          <p>
            منصورتک برای یک هدف روشن شکل می‌گیرد: دسترسی به لپ‌تاپ‌های باکیفیت،
            با قیمت منطقی. تمرکز ما روی لپ‌تاپ‌های دست‌دوم از برندهای معتبر و
            لوازم جانبی موردنیاز شماست.
          </p>
          <p style={{ marginTop: 20 }}>
            از کارهای روزمره تا برنامه‌نویسی و گیمینگ، انتخاب درست از شناخت نیاز
            شروع می‌شود. شفافیت در مشخصات، وضعیت دستگاه و گارانتی، پایه اعتماد
            ماست.
          </p>
          <div style={{ marginTop: 30 }}>
            <CTA href="/shop">مجموعه را کشف کن</CTA>
          </div>
        </div>
        <div className="editorial-image">
          <Image
            src="/images/hero-laptop.webp"
            alt="تصویر مفهومی لپ‌تاپ منصورتک"
            fill
            sizes="(max-width:800px) 90vw, 45vw"
          />
        </div>
      </div>
      <div className="values-grid">
        {[
          [
            "01",
            "کیفیت مطلوب",
            "برندهای شناخته‌شده و انتخاب بر اساس کاربرد؛ با تأکید بر کیفیت دستگاه.",
          ],
          [
            "02",
            "قیمت منطقی",
            "محصولات اقتصادی برای دانشجویان، حرفه‌ای‌ها، گیمرها و عموم مردم.",
          ],
          [
            "03",
            "شفافیت و اعتماد",
            "وضعیت هر محصول و شرایط نهایی گارانتی باید قبل از خرید روشن باشد.",
          ],
        ].map(([n, t, d]) => (
          <CardSurface key={n} className="value-card">
            <span>{n}</span>
            <h2>{t}</h2>
            <p>{d}</p>
          </CardSurface>
        ))}
      </div>
    </main>
  );
}
