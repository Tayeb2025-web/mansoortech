"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { adminService } from "@/services/admin.service";
import { setAdminNumerals } from "@/lib/admin-format";
import type { AdminState, Command, Session } from "@/types/admin";
type Context = {
  state: AdminState | null;
  session: Session;
  loading: boolean;
  busy: boolean;
  error: string;
  refresh: () => Promise<void>;
  mutate: (command: Command) => Promise<boolean>;
  toast: string;
};
const AdminContext = createContext<Context | null>(null);
export function AdminProvider({
  children,
  session,
  initialState,
}: {
  children: React.ReactNode;
  session: Session;
  initialState?: AdminState;
}) {
  const [state, setState] = useState<AdminState | null>(initialState || null);
  const [loading, setLoading] = useState(!initialState);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const pending = useRef(false);
  const refresh = useCallback(async () => {
    try {
      setError("");
      const data = await adminService.load();
      setAdminNumerals(data.settings.numerals);
      setState(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "داده دریافت نشد.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    const c = new AbortController();
    adminService
      .load(c.signal)
      .then((data) => {
        setAdminNumerals(data.settings.numerals);
        setState(data);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => setLoading(false));
    const focus = () => {
      if (!pending.current) void refresh();
    };
    window.addEventListener("focus", focus);
    return () => {
      c.abort();
      window.removeEventListener("focus", focus);
    };
  }, [refresh]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  const mutate = async (command: Command) => {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const data = await adminService.command(command);
      setAdminNumerals(data.settings.numerals);
      setState(data);
      setToast("تغییرات با موفقیت ذخیره شد.");
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "عملیات انجام نشد.");
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  return (
    <AdminContext.Provider
      value={{ state, session: state?.session || session, loading, busy, error, refresh, mutate, toast }}
    >
      {children}
    </AdminContext.Provider>
  );
}
export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("AdminProvider missing");
  return context;
}
