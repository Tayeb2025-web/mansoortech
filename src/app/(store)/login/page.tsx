import { AuthForm } from "@/components/auth-form";

import { pageMetadata, privateRobots } from "@/lib/seo";
export const metadata = {
  ...pageMetadata(
    "ورود به منصورتک",
    "ورود امن به حساب منصورتک با شماره موبایل یا ایمیل.",
    "/login/",
  ),
  robots: privateRobots,
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
