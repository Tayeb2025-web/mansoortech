import { ConsultationForm } from "@/components/consultation-form";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "درخواست پیکربندی لپ‌تاپ",
  "نیاز پردازشی، رم، حافظه و بودجه خود را برای انتخاب یا درخواست پیکربندی مناسب لپ‌تاپ با منصورتک در میان بگذارید.",
  "/custom-build/",
);
export default function CustomBuild() {
  return (
    <main id="main-content" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">MADE FOR YOUR WORKFLOW</span>
        <h1>
          نیاز تو،
          <br />
          <span>مشخصات دلخواه تو.</span>
        </h1>
        <p>
          درخواست مدل یا پیکربندی لپ‌تاپ؛ موجودی و امکان ارتقا پس از بررسی تأیید
          می‌شود.
        </p>
      </div>
      <div className="contact-layout">
        <div className="contact-copy">
          <h2>انتخاب را دقیق‌تر کن.</h2>
          <p>
            اگر رم بیشتر، حافظه سریع‌تر یا مدل مشخصی نیاز داری، کاربرد و مشخصات
            دلخواهت را بنویس. سازگاری قطعات، موجودی و قیمت نهایی باید پیش از
            سفارش واقعی بررسی شوند.
          </p>
          <p className="sample-note">
            این درخواست تضمین موجودی یا امکان ارتقا نیست. کاربرد، بودجه و راه
            تماس شما برای بررسی در فروشگاه ثبت می‌شوند.
          </p>
        </div>
        <ConsultationForm custom />
      </div>
    </main>
  );
}
