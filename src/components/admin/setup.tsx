"use client";
import { useEffect, useState } from "react";
import { cloudRequest } from "@/services/cloud.service";
import { getSupabase } from "@/lib/supabase/client";
import { useAdminRouter } from "./routing";
export function AdminSetup() {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useAdminRouter();
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    setToken(params.get("token") || "");
    if (params.has("token"))
      history.replaceState(null, "", window.location.pathname);
  }, []);
  return (
    <main
      id="main-content"
      className="ad-login"
      style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}
    >
      <section className="ad-login-form">
        <div className="ad-login-box">
          <p className="ad-eyebrow">MANSOORTECH</p>
          <h1>فعال‌سازی حساب مدیریت</h1>
          <p>
            رمزی با حداقل ۱۲ کاراکتر انتخاب کنید. این لینک فقط یک‌بار قابل
            استفاده است.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const password = String(data.get("password"));
              if (password !== data.get("confirm")) {
                setError("تکرار رمز یکسان نیست.");
                return;
              }
              setBusy(true);
              setError("");
              try {
                const { email } = await cloudRequest<{ email: string }>(
                  "activate",
                  { token, password },
                );
                const { error } = await getSupabase().auth.signInWithPassword({
                  email,
                  password,
                });
                if (error) throw error;
                router.replace("/adminpanel/dashboard");
              } catch (e) {
                setError(
                  e instanceof Error ? e.message : "فعال‌سازی انجام نشد.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              رمز جدید
              <input
                name="password"
                type="password"
                required
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                dir="ltr"
              />
            </label>
            <label>
              تکرار رمز
              <input
                name="confirm"
                type="password"
                required
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                dir="ltr"
              />
            </label>
            {error && (
              <p role="alert" className="ad-error">
                {error}
              </p>
            )}
            <button className="ad-button" disabled={busy || !token}>
              {busy ? "در حال فعال‌سازی…" : "فعال‌سازی و ورود"}
            </button>
            {!token && (
              <p className="ad-demo-note">
                صفحه را از لینک خصوصی فعال‌سازی باز کنید.
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
