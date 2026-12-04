"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ShieldCheck, ArrowUpLeft, Leaf } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { adminService } from "@/services/admin.service";
import { useAdminRouter } from "./routing";
export function AdminLogin() {
  const router = useAdminRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main id="main-content" className="ad-login">
      <section className="ad-login-story">
        <Link href="/" className="ad-brand">
          <span className="ad-brand-mark">
            m<span>t</span>
          </span>
          <div>
            <strong>منصورتک</strong>
            <small>MANSOORTECH</small>
          </div>
        </Link>
        <div>
          <span className="ad-login-eyebrow">THE SPACE TO MOVE FORWARD</span>
          <h1>
            پشت هر انتخاب خوب،
            <br />
            <span>یک مدیریت دقیق است.</span>
          </h1>
          <p>
            محصولات، سفارش‌ها و ارتباط با مشتریان؛
            <br />
            همه در یک فضای روشن و منظم.
          </p>
        </div>
        <span className="ad-login-signature">
          <Leaf size={20} />
          قدرت برای پیشرفت. تخصص برای انتخاب.
        </span>
      </section>
      <section className="ad-login-form">
        <Link href="/" className="ad-back-link">
          بازگشت به فروشگاه <ArrowUpLeft size={17} />
        </Link>
        <div className="ad-login-box">
          <span className="ad-login-lock">
            <ShieldCheck size={27} />
          </span>
          <p className="ad-eyebrow">فضای مدیریت منصورتک</p>
          <h2>خوش آمدید.</h2>
          <p>با ایمیل و رمز حساب مدیریت وارد شوید.</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const values = new FormData(e.currentTarget);
              setBusy(true);
              setError("");
              try {
                const { error } = await getSupabase().auth.signInWithPassword({
                  email: String(values.get("email")),
                  password: String(values.get("password")),
                });
                if (error)
                  throw new Error(
                    "ایمیل یا رمز معتبر نیست، یا ایمیل هنوز تأیید نشده است.",
                  );
                await adminService.load();
                router.replace("/adminpanel/dashboard");
              } catch (e) {
                setError(e instanceof Error ? e.message : "ورود انجام نشد.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              ایمیل
              <input
                type="email"
                name="email"
                dir="ltr"
                required
                autoComplete="username"
                maxLength={254}
              />
            </label>
            <label>
              رمز عبور
              <input
                type="password"
                name="password"
                dir="ltr"
                required
                autoComplete="current-password"
                maxLength={128}
              />
            </label>
            {error && (
              <p className="ad-error" role="alert">
                {error}
              </p>
            )}
            <button className="ad-button" disabled={busy}>
              {busy ? "در حال ورود…" : "ورود به پنل"}
              <ArrowLeft size={18} />
            </button>
          </form>
          <div className="ad-demo-note">
            <b>ورود امن به حساب مدیریت</b>
            <p>دسترسی هر حساب توسط مدیر کل تعیین می‌شود.</p>
            <Link href="/login">بازیابی رمز و حساب کاربری</Link>
          </div>
        </div>
        <small className="ad-login-copyright">MANSOORTECH ADMIN · KABUL</small>
      </section>
    </main>
  );
}
