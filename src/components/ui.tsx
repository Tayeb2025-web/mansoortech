import Link from "next/link";
import { currency } from "@/lib/products";
export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`brand ${light ? "brand-light" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        m<span>.</span>
      </span>
      <span>
        <strong>منصورتک</strong>
        <small dir="ltr">MANSOORTECH</small>
      </span>
    </span>
  );
}
export function CTA({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link href={href} className={`cta ${secondary ? "cta-secondary" : ""}`}>
      {children}
    </Link>
  );
}
export function Price({ value, old }: { value: number; old?: number }) {
  return (
    <span className="price">
      <span>
        {currency(value)} <small>افغانی</small>
      </span>
      {old && <del>{currency(old)}</del>}
    </span>
  );
}
export function SectionTitle({
  eyebrow,
  title,
  description,
  href,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
}) {
  return (
    <div className="section-title">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && (
        <Link className="text-link" href={href}>
          مشاهده همه
        </Link>
      )}
    </div>
  );
}
export function PromoBanner() {
  return (
    <div className="promo-banner">
      <span>یک انتخاب هوشمندانه، یک شروع قدرتمند.</span>
      <Link href="/shop?sort=price-asc">انتخاب‌های اقتصادی</Link>
      <span className="latin" dir="ltr">
        SMART TECH. FAIR VALUE.
      </span>
    </div>
  );
}
