import {
  ShieldCheck,
  Truck,
  RotateCcw,
  BadgeCheck,
} from "@/components/ui/icons";
import { CTA } from "@/components/ui";
import { CardSurface } from "@/components/ui/card-surface";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "گارانتی، ارسال و پشتیبانی",
  "راهنمای گارانتی لپ‌تاپ، هماهنگی ارسال در افغانستان، شرایط مرجوعی و راه‌های دریافت پشتیبانی از منصورتک.",
  "/support/",
);
export default function Support() {
  return (
    <main id="main-content" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">CONFIDENCE IN EVERY CHOICE</span>
        <h1>
          اعتماد،
          <br />
          <span>با جزئیات روشن.</span>
        </h1>
        <p>اطلاعات فعلی خدمات و مواردی که پیش از فروش واقعی باید تأیید شوند.</p>
      </div>
      <div className="support-grid">
        <CardSurface className="support-card">
          <ShieldCheck size={32} />
          <h2>گارانتی لپ‌تاپ‌ها</h2>
          <p>
            منصورتک لپ‌تاپ‌های باکیفیت از برندهای مشهور را با گارانتی عرضه
            می‌کند. مدت گارانتی، قطعات تحت پوشش، استثناها و روند پیگیری باید
            برای هر محصول مشخص شوند.
          </p>
          <small>
            در این نسخه مدت یا شرایط تأییدنشده‌ای به‌عنوان تعهد قطعی اعلام
            نمی‌شود.
          </small>
        </CardSurface>
        <CardSurface className="support-card">
          <BadgeCheck size={32} />
          <h2>وضعیت دستگاه</h2>
          <p>
            بیشتر لپ‌تاپ‌ها دست‌دوم هستند. برای فروش واقعی، تصاویر همان دستگاه،
            وضعیت ظاهری، سلامت باتری و نتیجه بررسی فنی باید به صفحه محصول اضافه
            شوند.
          </p>
          <small>
            درجه A و مشخصات موجود فعلاً داده نمونه‌اند؛ تصاویر تولیدشده عکس
            دستگاه واقعی نیستند.
          </small>
        </CardSurface>
        <CardSurface className="support-card" id="delivery">
          <Truck size={32} />
          <h2>ارسال و پرداخت درب منزل</h2>
          <p>
            پرداخت حضوری درب منزل از روش‌های مدنظر فروشگاه است. شهرهای تحت پوشش،
            هزینه ارسال، زمان تحویل و شرایط پرداخت باید پیش از راه‌اندازی فروش
            واقعی نهایی شوند.
          </p>
          <small>هزینه ارسال در این نسخه رایگان فرض نشده است.</small>
        </CardSurface>
        <CardSurface className="support-card">
          <RotateCcw size={32} />
          <h2>مرجوعی و خدمات پس از فروش</h2>
          <p>
            سیاست مرجوعی، مهلت بررسی دستگاه و شرایط خدمات پس از فروش هنوز اعلام
            نشده‌اند. پیش از خرید واقعی باید متن نهایی این شرایط در دسترس مشتری
            باشد.
          </p>
          <small>
            برای سؤال یا انتخاب محصول، از فرم درخواست مشاوره استفاده کن.
          </small>
        </CardSurface>
      </div>
      <div style={{ marginTop: 40 }}>
        <CTA href="/contact">درخواست راهنمایی</CTA>
      </div>
    </main>
  );
}
