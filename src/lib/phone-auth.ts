export type PhoneCountry = "AF" | "IR";

export const phoneCountries = {
  AF: {
    label: "افغانستان",
    dial: "+93",
    placeholder: "070 123 4567",
    pattern: /^7\d{8}$/,
  },
  IR: {
    label: "ایران",
    dial: "+98",
    placeholder: "0912 345 6789",
    pattern: /^9\d{9}$/,
  },
} as const;

export function latinDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632));
}

export function normalizePhone(value: string, selectedCountry: PhoneCountry) {
  let digits = latinDigits(value)
    .trim()
    .replace(/[\s()-]/g, "");
  if (!/^\+?\d+$/.test(digits))
    throw new Error("شماره موبایل معتبر را وارد کن.");
  let country = selectedCountry;
  if (digits.startsWith("00")) digits = "+" + digits.slice(2);
  if (digits.startsWith("+")) {
    if (digits.startsWith("+93")) {
      country = "AF";
      digits = digits.slice(3);
    } else if (digits.startsWith("+98")) {
      country = "IR";
      digits = digits.slice(3);
    } else throw new Error("شمارهٔ ایران یا افغانستان را وارد کن.");
  } else if (digits.startsWith("98") && digits.length === 12) {
    country = "IR";
    digits = digits.slice(2);
  } else if (digits.startsWith("93") && digits.length === 11) {
    country = "AF";
    digits = digits.slice(2);
  }
  digits = digits.replace(/^0/, "");
  if (!phoneCountries[country].pattern.test(digits)) {
    throw new Error(
      `شمارهٔ موبایل ${phoneCountries[country].label} را درست وارد کن.`,
    );
  }
  return { country, phone: phoneCountries[country].dial + digits };
}

export function phoneAuthError(
  error: { code?: string; status?: number } | null,
  verifying = false,
) {
  if (error?.code === "otp_expired")
    return "کد معتبر نیست یا منقضی شده است؛ کد را بررسی کن یا دوباره درخواست بده.";
  if (
    error?.status === 429 ||
    ["over_sms_send_rate_limit", "over_request_rate_limit"].includes(
      error?.code || "",
    )
  ) {
    return "درخواست‌ها زیاد شده است؛ کمی صبر کن و دوباره تلاش کن.";
  }
  if (
    ["phone_provider_disabled", "sms_provider_disabled"].includes(
      error?.code || "",
    )
  ) {
    return "ورود پیامکی هنوز در دسترس نیست؛ می‌توانی با ایمیل وارد شوی.";
  }
  if (error?.code === "otp_disabled")
    return "برای این شماره امکان ورود نیست؛ اگر حساب نداری، از ثبت‌نام شروع کن.";
  return verifying
    ? "تأیید کد انجام نشد؛ کد و اتصال اینترنت را بررسی کن."
    : "پیامک ارسال نشد؛ شماره را بررسی کن و دوباره تلاش کن یا با ایمیل وارد شو.";
}
