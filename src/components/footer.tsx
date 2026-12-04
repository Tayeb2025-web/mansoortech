"use client";

import { useStore } from "./store-provider";
import { Brand } from "./ui";
import DitheredFooter, { type FooterColumn } from "./ui/dithered-footer";

const columns: FooterColumn[] = [
  {
    title: "کشف محصولات",
    links: [
      { label: "همه لپ‌تاپ‌ها", href: "/shop" },
      { label: "لپ‌تاپ‌های گیمینگ", href: "/shop?use=gaming" },
      { label: "لوازم جانبی", href: "/shop?category=accessory" },
      { label: "برندها", href: "/brands" },
      { label: "پیشنهادهای ویژه", href: "/offers" },
    ],
  },
  {
    title: "خدمات و پشتیبانی",
    links: [
      { label: "گارانتی و پشتیبانی", href: "/support" },
      { label: "ارسال و مرجوعی", href: "/support#delivery" },
      { label: "درخواست پیکربندی", href: "/custom-build" },
      { label: "مشاوره خرید", href: "/contact" },
    ],
  },
  {
    title: "منصورتک",
    links: [
      { label: "درباره منصورتک", href: "/about" },
      { label: "تماس با ما", href: "/contact" },
      { label: "حساب کاربری", href: "/account" },
    ],
  },
];

export function Footer() {
  const { settings } = useStore();
  const storeName = settings?.storeName || "منصورتک";
  return (
    <DitheredFooter
      brand={storeName}
      brandLogo={<Brand />}
      wordmark="mansoortech"
      tagline={settings?.tagline || "قدرت برای پیشرفت. تخصص برای انتخاب."}
      location={settings?.address || "افغانستان · همراه مسیر شما"}
      contact={settings?.contact || "پرداخت حضوری درب منزل"}
      introAction={{
        label: "برای انتخاب لپ‌تاپ، مشاوره بگیر",
        href: "/contact",
      }}
      columns={columns}
      copyright={`© ${new Date().getFullYear()} ${storeName} · تمامی حقوق محفوظ است.`}
      accent="#164d3a"
    />
  );
}
