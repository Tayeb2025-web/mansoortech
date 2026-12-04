import { AuthForm } from "@/components/auth-form";

import { pageMetadata, privateRobots } from "@/lib/seo";
export const metadata = {
  ...pageMetadata(
    "ثبت‌نام در منصورتک",
    "ساخت حساب منصورتک و مدیریت سفارش‌های شما.",
    "/register/",
  ),
  robots: privateRobots,
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
