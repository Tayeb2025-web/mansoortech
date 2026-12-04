"use client";
import { storeService } from "@/services/cloud.service";
import { useState, useRef } from "react";
import { CheckCircle2 } from "@/components/ui/icons";
export function ConsultationForm({ custom = false }: { custom?: boolean }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const key = useRef("");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const phone = String(data.get("phone")).replace(/[\s()+-]/g, "");
    if (!/^[0-9۰-۹٠-٩]{9,15}$/.test(phone)) {
      setError("شماره تماس معتبر وارد کن؛ بین ۹ تا ۱۵ رقم.");
      return;
    }
    if (busy) return;
    setBusy(true); setError("");
    if (!key.current) key.current = crypto.randomUUID();
    try {
      const result = await storeService.request({name:String(data.get('name')),phone,type:custom?'configuration':'consultation',use:String(data.get('use')),budget:Number(data.get('budget')),message:String(data.get('message')),key:key.current});
      localStorage.setItem(
        "mansoortech-consultation-summary",
        JSON.stringify({
          type: custom ? "configuration" : "consultation",
          use: data.get("use"),
          budget: data.get("budget"),
          backend: "supabase",
          createdAt: new Date().toISOString(),
        }),
      );
      setDone(true);
    } catch (error) { setError(error instanceof Error ? error.message : 'ثبت درخواست انجام نشد.'); }
    finally { setBusy(false); }
  };
  if (done)
    return (
      <div className="form-success" role="status">
        <CheckCircle2 size={35} />
        <h2>درخواست شما ثبت شد.</h2>
        <p>
          درخواست شما در سیستم فروشگاه ثبت شد. مسئول فروش برای بررسی نیاز شما تماس می‌گیرد.
        </p>
        <button
          className="text-link"
          onClick={() => { setDone(false); key.current = ''; }}
          style={{ marginTop: 20 }}
        >
          درخواست جدید
        </button>
      </div>
    );
  return (
    <form className="consultation-form" onSubmit={submit}>
      <div className="notice">
        اطلاعات تماس و نیاز خود را برای مشاوره وارد کنید.
      </div>
      <div className="form-grid">
        <label>
          نام شما
          <input
            name="name"
            required
            autoComplete="name"
            placeholder="نام و نام خانوادگی"
            maxLength={100}
          />
        </label>
        <label>
          شماره تماس
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            dir="ltr"
            placeholder="07xxxxxxxx"
          />
        </label>
        <label>
          کاربرد اصلی
          <select name="use" required defaultValue="">
            <option value="" disabled>
              انتخاب کن
            </option>
            <option>برنامه‌نویسی و کار</option>
            <option>گیمینگ</option>
            <option>طراحی و تولید محتوا</option>
            <option>روزمره و دانشجویی</option>
          </select>
        </label>
        <label>
          بودجه تقریبی (افغانی)
          <input
            name="budget"
            type="number"
            min="1000"
            max="500000"
            step="500"
            required
            placeholder="مثلاً ۲۵۰۰۰"
          />
        </label>
        <label className="form-full">
          {custom ? "مشخصات دلخواه" : "از نیازت بگو"}
          <textarea
            name="message"
            required
            maxLength={1500}
            placeholder={
              custom
                ? "رم، حافظه، برند یا مدل دلخواهت را بنویس…"
                : "چه کارهایی با لپ‌تاپ انجام می‌دهی؟"
            }
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <button className="cta" type="submit" disabled={busy}>
        {busy ? 'در حال ثبت…' : 'ثبت درخواست'}
      </button>
    </form>
  );
}
