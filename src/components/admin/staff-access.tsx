"use client";
import { useState } from "react";
import { Modal } from "./shared";
import { useAdmin } from "./provider";
import { cloudRequest } from "@/services/cloud.service";
import { roleLabels } from "@/lib/admin-config";
export function StaffAccess() {
  const { refresh } = useAdmin();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  return (
    <>
      <button
        className="ad-button"
        onClick={() => {
          setOpen(true);
          setDone(false);
          setError("");
        }}
      >
        افزودن دسترسی با ایمیل
      </button>
      {open && (
        <Modal title="دسترسی حساب مدیریت" onClose={() => setOpen(false)}>
          {done ? (
            <p role="status">
              دسترسی ثبت شد. کاربر باید با همین ایمیل ثبت‌نام و ایمیلش را تأیید
              کند. حساب موجود بلافاصله در فهرست مدیران نمایش داده می‌شود.
            </p>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const values = new FormData(e.currentTarget);
                setBusy(true);
                setError("");
                try {
                  await cloudRequest("staffAccess", {
                    email: String(values.get("email")),
                    name: String(values.get("name")),
                    role: String(values.get("role")),
                  });
                  await refresh();
                  setDone(true);
                } catch (e) {
                  setError(
                    e instanceof Error ? e.message : "ثبت دسترسی انجام نشد.",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              <div className="ad-form-grid">
                <label>
                  نام مدیر
                  <input name="name" required minLength={2} maxLength={100} />
                </label>
                <label>
                  ایمیل
                  <input name="email" type="email" required dir="ltr" />
                </label>
                <label>
                  نقش
                  <select name="role" defaultValue="support">
                    {Object.entries(roleLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {error && (
                <p role="alert" className="ad-error">
                  {error}
                </p>
              )}
              <div className="ad-form-footer">
                <button className="ad-button" disabled={busy}>
                  {busy ? "در حال ثبت…" : "ثبت دسترسی"}
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
