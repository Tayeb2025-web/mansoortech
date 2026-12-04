"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
} from "@/components/ui/icons";

import { getSupabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { PhoneAuthForm } from "./phone-auth-form";
type AuthMode = "login" | "register";

function PasswordField({
  confirm = false,
  register = false,
}: {
  confirm?: boolean;
  register?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const id = confirm ? "confirm-password" : "password";
  const label = confirm ? "تکرار رمز عبور" : "رمز عبور";
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-password">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          required
          minLength={register ? 12 : undefined}
          maxLength={128}
          dir="ltr"
          autoComplete={register ? "new-password" : "current-password"}
          aria-describedby={register && !confirm ? "password-hint" : undefined}
          placeholder={
            confirm
              ? "رمز عبور را دوباره بنویس"
              : register
                ? "حداقل ۱۲ کاراکتر"
                : "رمز عبورت را وارد کن"
          }
        />
        <button
          type="button"
          className="icon-button"
          aria-pressed={visible}
          aria-label={`${visible ? "پنهان کردن" : "نمایش"} ${label}`}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      {register && !confirm && (
        <small id="password-hint">
          حداقل ۱۲ کاراکتر؛ ترکیبی از حروف و اعداد انتخاب کن.
        </small>
      )}
    </div>
  );
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const register = mode === "register";
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const status = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [method, setMethod] = useState<"phone" | "email">("phone");
  useEffect(() => {
    const {
      data: { subscription },
    } = getSupabase().auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecovery(true);
        setMethod("email");
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (register && !String(values.get("name") || "").trim()) {
      setError("نام و نام خانوادگی را وارد کن.");
      form.querySelector<HTMLInputElement>("#name")?.focus();
      return;
    }
    if (register && values.get("password") !== values.get("confirm-password")) {
      setError("رمز عبور و تکرار آن یکسان نیستند.");
      form.querySelector<HTMLInputElement>("#confirm-password")?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const email = String(values.get("email") || "").trim();
      const password = String(values.get("password") || "");
      if (recovery) {
        const { error } = await getSupabase().auth.updateUser({ password });
        if (error) throw error;
        setSuccessMessage("رمز حساب با موفقیت تغییر کرد.");
        setRecovery(false);
      } else if (register) {
        const { data, error } = await getSupabase().auth.signUp({
          email,
          password,
          options: {
            data: { name: String(values.get("name")) },
            emailRedirectTo: window.location.origin + "/account/",
          },
        });
        if (error) throw error;
        if (data.session) {
          router.push("/account/");
          return;
        }
        setSuccessMessage(
          "لینک تأیید به ایمیل شما ارسال شد. پس از تأیید ایمیل وارد شوید.",
        );
      } else {
        const { error } = await getSupabase().auth.signInWithPassword({
          email,
          password,
        });
        if (error)
          throw new Error("ایمیل یا رمز معتبر نیست، یا ایمیل تأیید نشده است.");
        router.push("/account/");
        return;
      }
      form.reset();
      setDone(true);
      requestAnimationFrame(() => status.current?.focus());
    } catch (e) {
      setError(e instanceof Error ? e.message : "عملیات حساب انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="main-content" className="page-shell auth-page">
      <div className="auth-layout">
        <section className="auth-story" aria-label="همراه مسیر بعدی تو">
          <span className="eyebrow" dir="ltr">
            YOUR NEXT CHAPTER / MANSOORTECH
          </span>
          <h2>
            یک انتخاب خوب،
            <br />
            <span>یک شروع تازه.</span>
          </h2>
          <p>
            از اولین خط کد تا ایده بعدی؛
            <br />
            همراه مسیر تو هستیم.
          </p>
          <div className="auth-story-image">
            <Image
              src="/images/thinkpad-laptop-transparent.webp"
              alt="لپ‌تاپ نمونه منصورتک با نمایشگر سبز"
              fill
              priority
              sizes="(max-width:900px) 90vw, 45vw"
            />
          </div>
          <div className="auth-story-bottom">
            <span>
              <Check size={15} /> انتخاب از برندهای معتبر
            </span>
            <span dir="ltr">SMART TECH. FAIR VALUE.</span>
          </div>
        </section>
        <section className="auth-panel" aria-labelledby="auth-title">
          <div className="auth-tabs" aria-label="حساب کاربری">
            <Link
              href="/login"
              className={!register ? "active" : ""}
              aria-current={!register ? "page" : undefined}
            >
              ورود
            </Link>
            <Link
              href="/register"
              className={register ? "active" : ""}
              aria-current={register ? "page" : undefined}
            >
              ثبت‌نام
            </Link>
          </div>
          <div className="auth-intro">
            <span className="auth-symbol" aria-hidden="true">
              {register ? <UserRound size={22} /> : <LockKeyhole size={22} />}
            </span>
            <h1 id="auth-title">
              {register ? "به منصورتک خوش آمدی." : "خوش برگشتی."}
            </h1>
            <p className="auth-description">
              {method === "phone" && !recovery
                ? register
                  ? "با تأیید شماره موبایل، حساب خودت را بساز."
                  : "با کد یک‌بارمصرف وارد حساب خودت شو."
                : register
                  ? "برای شروع، اطلاعاتت را وارد کن."
                  : "برای ورود، ایمیل و رمز عبورت را وارد کن."}
            </p>
          </div>
          {!done && !recovery && (
            <div className="auth-methods" role="group" aria-label="روش ورود">
              <button
                type="button"
                disabled={busy}
                aria-pressed={method === "phone"}
                onClick={() => {
                  setMethod("phone");
                  setError("");
                }}
              >
                شماره موبایل
              </button>
              <button
                type="button"
                disabled={busy}
                aria-pressed={method === "email"}
                onClick={() => {
                  setMethod("email");
                  setError("");
                }}
              >
                ایمیل و رمز عبور
              </button>
            </div>
          )}
          {method === "phone" && !recovery ? (
            <PhoneAuthForm key={mode} register={register} />
          ) : done ? (
            <div
              ref={status}
              className="auth-success"
              role="status"
              tabIndex={-1}
            >
              <CheckCircle2 size={36} />
              <h2>
                {register ? "ثبت‌نام انجام شد." : "عملیات حساب انجام شد."}
              </h2>
              <p>{successMessage}</p>
              <Link href="/shop" className="cta">
                کشف محصولات
              </Link>
              <button
                type="button"
                className="text-link"
                onClick={() => setDone(false)}
              >
                بازگشت به فرم
              </button>
            </div>
          ) : (
            <form
              className="auth-form"
              onSubmit={submit}
              onInput={() => error && setError("")}
            >
              {register && (
                <div className="auth-field">
                  <label htmlFor="name">نام و نام خانوادگی</label>
                  <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={100}
                    placeholder="نامت را بنویس"
                  />
                </div>
              )}
              <div className="auth-field">
                <label htmlFor="email">ایمیل</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  dir="ltr"
                  placeholder="you@example.com"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </div>
              <PasswordField register={register} />
              {register && <PasswordField confirm register />}
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="cta auth-submit" disabled={busy}>
                {busy
                  ? "در حال انجام…"
                  : recovery
                    ? "ثبت رمز جدید"
                    : register
                      ? "ساخت حساب کاربری"
                      : "ورود به حساب"}
              </button>
            </form>
          )}
          {!register && method === "email" && !recovery && !done && (
            <button
              type="button"
              className="text-link"
              disabled={busy}
              onClick={async () => {
                const email =
                  document.querySelector<HTMLInputElement>("#email")?.value;
                if (!email) {
                  setError("برای بازیابی ابتدا ایمیل را وارد کنید.");
                  return;
                }
                setBusy(true);
                try {
                  const { error } =
                    await getSupabase().auth.resetPasswordForEmail(email, {
                      redirectTo: window.location.origin + "/login/",
                    });
                  if (error) throw error;
                  setSuccessMessage(
                    "اگر حسابی با این ایمیل وجود داشته باشد، لینک بازیابی برای آن ارسال می‌شود.",
                  );
                  setDone(true);
                } catch (e) {
                  setError(
                    e instanceof Error ? e.message : "بازیابی انجام نشد.",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              رمز عبور را فراموش کرده‌ام
            </button>
          )}
          <p className="auth-switch">
            {register ? "قبلاً ثبت‌نام کرده‌ای؟" : "هنوز حساب نداری؟"}{" "}
            <Link href={register ? "/login" : "/register"}>
              {register ? "وارد شو" : "ثبت‌نام کن"}
            </Link>
          </p>
          <p className="auth-demo">
            {method === "phone"
              ? "کد تأیید را فقط در همین صفحه وارد کن و در اختیار دیگران نگذار."
              : "حساب شما در سیستم امن فروشگاه ایجاد می‌شود. رمز عبور در پنل فروشگاه نمایش داده نمی‌شود."}
          </p>
        </section>
      </div>
    </main>
  );
}
