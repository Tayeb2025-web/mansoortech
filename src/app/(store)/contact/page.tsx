import Link from "next/link";
import { MapPin, ShieldCheck, Settings2 } from "@/components/ui/icons";
import { ConsultationForm } from "@/components/consultation-form";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "تماس و مشاوره خرید لپ‌تاپ",
  "برای انتخاب لپ‌تاپ متناسب با بودجه، برنامه‌نویسی، بازی یا کار روزمره با منصورتک مشورت کنید و درخواست خود را ثبت کنید.",
  "/contact/",
);
export default function Contact() {
  return (
    <main id="main-content" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">LET’S FIND YOUR NEXT</span>
        <h1>
          از نیاز تو،
          <br />
          <span>به انتخاب درست.</span>
        </h1>
      </div>
      <div className="contact-layout">
        <div className="contact-copy">
          <h2>کنار مسیر تو هستیم.</h2>
          <p>
            بودجه و کاربردت را بگو تا برای انتخاب لپ‌تاپ مناسب، نقطه شروع روشنی
            داشته باشیم.
          </p>
          <div className="contact-details">
            <span>
              <MapPin size={20} style={{ display: "inline", marginLeft: 10 }} />
              افغانستان
            </span>
            <Link href="/support">
              <ShieldCheck size={20} />
              اطلاعات گارانتی و پشتیبانی
            </Link>
            <Link href="/custom-build">
              <Settings2 size={20} />
              درخواست پیکربندی دلخواه
            </Link>
          </div>
          <p className="sample-note">
            شماره تلفن، واتساپ، نشانی فروشگاه و ساعت کاری پس از دریافت اطلاعات
            واقعی اضافه می‌شوند.
          </p>
        </div>
        <ConsultationForm />
      </div>
    </main>
  );
}
