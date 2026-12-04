import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./auth.css";
import { siteUrl, siteDescription, pageMetadata } from "@/lib/seo";
const vazir = localFont({
  src: [
    {
      path: "../../public/fonts/IRANSansX-Light.woff",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/fonts/IRANSansX-Regular.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/IRANSansX-Medium.woff",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/IRANSansX-Bold.woff",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/fonts/IRANSansX-Black.woff",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-vazir",
  display: "swap",
});
export const metadata: Metadata = {
  ...pageMetadata("لپ‌تاپ و لوازم جانبی در افغانستان", siteDescription, "/"),
  metadataBase: new URL(siteUrl),
  title: {
    default: "منصورتک | قدرت برای پیشرفت، تخصص برای انتخاب",
    template: "%s | منصورتک",
  },
  description: siteDescription,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};
export const viewport: Viewport = { themeColor: "#164d3a" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa-AF" dir="rtl">
      <body className={vazir.variable}>
        <a href="#main-content" className="skip-link">
          رفتن به محتوای اصلی
        </a>
        {children}
      </body>
    </html>
  );
}
