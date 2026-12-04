import { Account } from "@/components/account";
import { pageMetadata, privateRobots } from "@/lib/seo";
export const metadata = {
  ...pageMetadata(
    "حساب کاربری",
    "مدیریت حساب و مشاهده سفارش‌های شما در منصورتک.",
    "/account/",
  ),
  robots: privateRobots,
};
export default function Page() {
  return (
    <main id="main-content" className="page-shell">
      <Account />
    </main>
  );
}
