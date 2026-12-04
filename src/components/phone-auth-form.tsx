"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import {
  latinDigits,
  normalizePhone,
  phoneAuthError,
  phoneCountries,
  type PhoneCountry,
} from "@/lib/phone-auth";
import "./phone-auth.css";

export function PhoneAuthForm({ register }: { register: boolean }) {
  const router = useRouter();
  const [country, setCountry] = useState<PhoneCountry>("AF");
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [sentPhone, setSentPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [resendAt, setResendAt] = useState(0);
  const [notice, setNotice] = useState("");
  const codeInput = useRef<HTMLInputElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);
  const requestInProgress = useRef(false);

  useEffect(() => {
    if (!resendAt) return;
    const update = () =>
      setSeconds(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [resendAt]);

  useEffect(() => {
    if (sentPhone) codeInput.current?.focus();
  }, [sentPhone]);

  async function send() {
    if (requestInProgress.current) return;
    setError("");
    let normalized;
    try {
      normalized = normalizePhone(number, country);
      if (register && !name.trim())
        throw new Error("نام و نام خانوادگی را وارد کن.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "شماره را بررسی کن.");
      return;
    }
    requestInProgress.current = true;
    setBusy(true);
    setNotice("");
    try {
      const { error } = await getSupabase().auth.signInWithOtp({
        phone: normalized.phone,
        options: {
          shouldCreateUser: register,
          ...(register ? { data: { name: name.trim() } } : {}),
        },
      });
      if (error) {
        setError(phoneAuthError(error));
        return;
      }
      setCountry(normalized.country);
      setSentPhone(normalized.phone);
      setCode("");
      setResendAt(Date.now() + 60000);
      setSeconds(60);
      setNotice("کد تأیید به شمارهٔ شما ارسال شد.");
      requestAnimationFrame(() => codeInput.current?.focus());
    } catch {
      setError("ارتباط برقرار نشد؛ اینترنت را بررسی کن و دوباره تلاش کن.");
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sentPhone) {
      await send();
      return;
    }
    if (requestInProgress.current) return;
    if (!/^\d{6}$/.test(code)) {
      setError("کد ۶ رقمی پیامک را وارد کن.");
      return;
    }
    requestInProgress.current = true;
    setBusy(true);
    setError("");
    try {
      const { data, error } = await getSupabase().auth.verifyOtp({
        phone: sentPhone,
        token: code,
        type: "sms",
      });
      if (error || !data.session) {
        setError(phoneAuthError(error, true));
        return;
      }
      setCode("");
      router.replace("/account/");
    } catch {
      setError("ارتباط برقرار نشد؛ دوباره تلاش کن.");
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  function changePhone() {
    setSentPhone("");
    setCode("");
    setError("");
    setNotice("");
    requestAnimationFrame(() => phoneInput.current?.focus());
  }

  return (
    <form className="auth-form phone-auth-form" onSubmit={submit}>
      {sentPhone ? (
        <>
          <div className="phone-auth-destination">
            <span>
              کد ارسال‌شده به <b dir="ltr">{sentPhone}</b> را وارد کن.
            </span>
            <button type="button" onClick={changePhone} disabled={busy}>
              تغییر شماره
            </button>
          </div>
          <div className="auth-field">
            <label htmlFor="phone-otp">کد تأیید ۶ رقمی</label>
            <input
              ref={codeInput}
              id="phone-otp"
              name="otp"
              className="phone-auth-code"
              type="text"
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              disabled={busy}
              aria-describedby="phone-otp-hint"
              onChange={(event) => {
                setCode(
                  latinDigits(event.target.value)
                    .replace(/\D/g, "")
                    .slice(0, 6),
                );
                setError("");
              }}
            />
            <small id="phone-otp-hint">
              کد یک‌بارمصرف است و پس از مدت کوتاهی منقضی می‌شود.
            </small>
          </div>
        </>
      ) : (
        <>
          {register && (
            <div className="auth-field">
              <label htmlFor="phone-name">نام و نام خانوادگی</label>
              <input
                id="phone-name"
                name="name"
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                disabled={busy}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
          )}
          <div className="phone-auth-entry">
            <div className="auth-field">
              <label htmlFor="phone-country">کشور</label>
              <select
                id="phone-country"
                value={country}
                disabled={busy}
                onChange={(event) => {
                  setCountry(event.target.value as PhoneCountry);
                  setError("");
                }}
              >
                {Object.entries(phoneCountries).map(([value, item]) => (
                  <option key={value} value={value}>
                    {item.label} ({item.dial})
                  </option>
                ))}
              </select>
            </div>
            <div className="auth-field">
              <label htmlFor="phone-number">شماره موبایل</label>
              <input
                ref={phoneInput}
                id="phone-number"
                name="phone"
                type="tel"
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                required
                maxLength={24}
                value={number}
                placeholder={phoneCountries[country].placeholder}
                disabled={busy}
                aria-describedby="phone-number-hint"
                onChange={(event) => {
                  setNumber(event.target.value);
                  setError("");
                }}
              />
            </div>
            <small id="phone-number-hint" className="phone-auth-hint">
              شمارهٔ خودت را وارد کن؛ کد تأیید برای همین شماره ارسال می‌شود.
            </small>
          </div>
        </>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="phone-auth-notice" role="status">
        {notice}
      </p>
      <button type="submit" className="cta auth-submit" disabled={busy}>
        {busy
          ? "در حال انجام…"
          : sentPhone
            ? "تأیید کد و ورود"
            : "دریافت کد تأیید"}
      </button>
      {sentPhone && (
        <button
          className="phone-auth-resend"
          type="button"
          disabled={busy || seconds > 0}
          onClick={() => void send()}
        >
          {seconds > 0
            ? `ارسال مجدد تا ${seconds.toLocaleString("fa-AF")} ثانیهٔ دیگر`
            : "ارسال مجدد کد"}
        </button>
      )}
    </form>
  );
}
