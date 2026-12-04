"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { adminService } from "@/services/admin.service";
import type { AdminState } from "@/types/admin";
import { AdminProvider } from "./provider";
import { AdminShell } from "./shell";
import { Skeleton } from "./shared";
export function AdminGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AdminState | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    const load = () => {
      adminService
        .load()
        .then((s) => {
          if (alive) {
            setState(s);
            setError("");
          }
        })
        .catch((e) => {
          if (alive) {
            setState(null);
            setError(e.message);
          }
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
    };
    load();
    const {
      data: { subscription },
    } = getSupabase().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setState(null);
        setError("از حساب خارج شدید.");
      } else if (event === "SIGNED_IN") setTimeout(load, 0);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);
  if (loading)
    return (
      <main id="main-content" className="page-shell">
        <Skeleton />
      </main>
    );
  if (!state)
    return (
      <main id="main-content" className="page-shell">
        <div className="empty-state">
          <h1>ورود به مدیریت</h1>
          <p role="alert">{error}</p>
          <Link className="cta" href="/adminpanel/login/">
            ورود به پنل
          </Link>
        </div>
      </main>
    );
  return (
    <AdminProvider session={state.session} initialState={state}>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
