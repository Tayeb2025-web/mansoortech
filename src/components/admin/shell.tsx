"use client";
import { AdminLink as Link } from "./routing";
import { useAdminPathname as usePathname, useAdminRouter as useRouter } from "./routing";
import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  Laptop,
  Layers,
  BadgeCheck,
  Package,
  ShoppingBag,
  CreditCard,
  Users,
  MessagesSquare,
  ShieldCheck,
  Wrench,
  RotateCcw,
  TicketPercent,
  Truck,
  ClipboardList,
  ChartNoAxesCombined,
  ReceiptText,
  FileText,
  Bell,
  UserCog,
  History,
  Settings,
  AlertCircle,
  ArrowUpLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  PanelRightClose,
  Search,
  Sun,
  X,
} from "lucide-react";
const Icons = {
  LayoutDashboard,
  Laptop,
  Layers,
  BadgeCheck,
  Package,
  ShoppingBag,
  CreditCard,
  Users,
  MessagesSquare,
  ShieldCheck,
  Wrench,
  RotateCcw,
  TicketPercent,
  Truck,
  ClipboardList,
  ChartNoAxesCombined,
  ReceiptText,
  FileText,
  Bell,
  UserCog,
  History,
  Settings,
  AlertCircle,
  ArrowUpLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  PanelRightClose,
  Search,
  Sun,
  X,
};
import { canRead, canWrite, navItems, roleLabels } from "@/lib/admin-config";
import { useAdmin } from "./provider";
import { getSupabase } from "@/lib/supabase/client";
import { date, Modal, Skeleton } from "./shared";
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { state, session, loading, error, refresh, toast } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [clock, setClock] = useState("");
  const [mobile, setMobile] = useState(false);
  const sidebar = useRef<HTMLElement>(null);
  useEffect(() => {
    setDark(localStorage.getItem("mt-admin-theme") === "dark");
    setCollapsed(localStorage.getItem("mt-admin-collapsed") === "true");
    setClock(date(new Date().toISOString()));
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(max-width:760px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (sidebar.current) sidebar.current.inert = mobile && !menu;
  }, [mobile, menu]);
  useEffect(() => {
    setMenu(false);
  }, [pathname]);
  useEffect(() => {
    if (state && localStorage.getItem("mt-admin-theme") === null)
      setDark(state.settings.darkMode);
  }, [state]);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  useEffect(() => {
    if (!menu || !mobile) return;
    const overflow = document.body.style.overflow;
    const previous = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";
    sidebar.current?.querySelector<HTMLElement>("a,button")?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const nodes = sidebar.current?.querySelectorAll<HTMLElement>("a,button");
      if (!nodes?.length) return;
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", trap);
    return () => {
      window.removeEventListener("keydown", trap);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [menu, mobile]);
  const current = navItems.find(([path]) =>
    pathname.startsWith(`/adminpanel/${path}`),
  );
  const unread =
    state?.entities.notifications?.filter((n) => n.status === "unread")
      .length || 0;
  const links = navItems.filter(([path]) => canRead(session.role, path));
  const results = [
    ...(state?.products || []).map((p) => ({
      id: p.id,
      name: p.name,
      sub: p.sku,
      href: `/adminpanel/products/${p.id}`,
    })),
    ...(state?.orders || []).map((o) => ({
      id: o.id,
      name: o.id,
      sub: o.name,
      href: `/adminpanel/orders/${o.id}`,
    })),
    ...(state?.entities.customers || []).map((c) => ({
      id: c.id,
      name: String(c.name),
      sub: String(c.phone),
      href: `/adminpanel/customers/${c.id}`,
    })),
    ...(state?.entities.requests || []).map((c) => ({
      id: c.id,
      name: String(c.name),
      sub: String(c.message),
      href: `/adminpanel/requests/${c.id}`,
    })),
    ...(state?.devices || []).map((d) => ({
      id: d.id,
      name: d.serial,
      sub:
        state?.products.find((p) => p.id === d.productId)?.name || d.productId,
      href: `/adminpanel/inventory/devices/${d.id}`,
    })),
    ...(state?.invoices || []).map((i) => ({
      id: i.id,
      name: i.id,
      sub: i.order.name,
      href: `/adminpanel/invoices/${i.id}`,
    })),
  ]
    .filter((r) =>
      `${r.name} ${r.sub}`.toLowerCase().includes(query.toLowerCase()),
    )
    .slice(0, 8);
  return (
    <div
      className={`ad-root ${dark ? "ad-dark" : ""} ${collapsed ? "ad-collapsed" : ""}`}
    >
      <aside
        ref={sidebar}
        role={mobile && menu ? "dialog" : undefined}
        aria-modal={mobile && menu ? true : undefined}
        className={`ad-sidebar ${menu ? "ad-sidebar-open" : ""}`}
        aria-label="منوی مدیریت"
      >
        <Link className="ad-brand" href="/adminpanel/dashboard">
          <span className="ad-brand-mark">
            m<span>t</span>
          </span>
          <div>
            <strong>منصورتک</strong>
            <small>MANSOORTECH</small>
          </div>
        </Link>
        <button
          className="ad-mobile-close ad-icon"
          aria-label="بستن منوی مدیریت"
          onClick={() => setMenu(false)}
        >
          <Icons.X size={20} />
        </button>
        <div className="ad-sidebar-label">فضای کار شما</div>
        <nav>
          {links.map(([path, label, icon, group], i) => {
            const Icon = Icons[icon];
            const active = pathname.startsWith(`/adminpanel/${path}`);
            return (
              <div key={path}>
                {(i === 0 || links[i - 1][3] !== group) && (
                  <p className="ad-nav-group">{group}</p>
                )}
                <Link
                  href={`/adminpanel/${path}`}
                  className={active ? "active" : ""}
                  title={label}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={19} />
                  <span>{label}</span>
                  {path === "requests" && state && (
                    <small>
                      {state.entities.requests?.filter(
                        (r) => r.status === "new",
                      ).length || 0}
                    </small>
                  )}
                </Link>
              </div>
            );
          })}
        </nav>
        <div className="ad-sidebar-bottom">
          <div className="ad-demo-chip">
            <span />
            متصل به Supabase
          </div>
          <Link href="/" target="_blank">
            <Icons.ExternalLink size={17} />
            <span>مشاهده فروشگاه</span>
          </Link>
          <button
            onClick={() => {
              setCollapsed(!collapsed);
              localStorage.setItem("mt-admin-collapsed", String(!collapsed));
            }}
          >
            <Icons.PanelRightClose size={18} />
            <span>جمع‌کردن منو</span>
          </button>
        </div>
      </aside>
      {menu && (
        <button
          className="ad-sidebar-overlay"
          aria-label="بستن منو"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="ad-workspace">
        <header className="ad-topbar">
          <div className="ad-topbar-start">
            <button
              className="ad-icon ad-menu-toggle"
              aria-label="باز کردن منوی مدیریت"
              onClick={() => setMenu(true)}
            >
              <Icons.Menu size={22} />
            </button>
            <span className="ad-breadcrumb">
              پنل مدیریت <Icons.ChevronLeft size={14} />
              <b>{current?.[1] || "داشبورد"}</b>
            </span>
          </div>
          <div className="ad-topbar-actions">
            <button
              className="ad-global-search"
              onClick={() => {
                setQuery("");
                setSearch(true);
              }}
            >
              <Icons.Search size={17} />
              <span>جست‌وجوی سریع</span>
              <kbd>⌘ K</kbd>
            </button>
            <span className="ad-current-date">{clock}</span>
            <button
              className="ad-icon"
              aria-label="تغییر حالت روشن و تاریک"
              onClick={() => {
                setDark(!dark);
                localStorage.setItem("mt-admin-theme", dark ? "light" : "dark");
              }}
            >
              {dark ? <Icons.Sun size={19} /> : <Icons.Moon size={19} />}
            </button>
            <Link
              className="ad-icon ad-notification"
              href="/adminpanel/notifications"
              aria-label="اعلان‌های مدیریت"
            >
              <Icons.Bell size={19} />
              {unread > 0 && <span />}
            </Link>
            <details className="ad-profile">
              <summary>
                <span className="ad-avatar">م</span>
                <span>
                  <b>{session.name}</b>
                  <small>{roleLabels[session.role]}</small>
                </span>
                <Icons.ChevronDown size={14} />
              </summary>
              <div>
                <p>نشست حساب مدیریت</p>
                <button
                  onClick={async () => {
                    const { error } = await getSupabase().auth.signOut(); if (error) throw error;
                    if (!error) {
                      router.replace("/adminpanel/login");
                      router.refresh();
                    }
                  }}
                >
                  <Icons.LogOut size={16} />
                  خروج از پنل
                </button>
              </div>
            </details>
          </div>
        </header>
        <main id="main-content" className="ad-main">
          {error && (
            <div className="ad-error" role="alert">
              <Icons.AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={() => void refresh()}>تلاش دوباره</button>
            </div>
          )}
          {loading ? (
            <Skeleton />
          ) : state ? (
            children
          ) : (
            <div className="ad-empty">
              <h2>داده‌ها دریافت نشدند</h2>
              <button className="ad-button" onClick={() => void refresh()}>
                تلاش دوباره
              </button>
              <Link href="/adminpanel/login">ورود دوباره</Link>
            </div>
          )}
        </main>
        <footer className="ad-footer">
          <span>منصورتک · قدرت برای پیشرفت، تخصص برای انتخاب</span>
          <span>داده‌های ساختگی · AFN · Asia/Kabul</span>
        </footer>
      </div>
      {toast && (
        <div className="ad-toast" role="status">
          <Icons.CheckCircle2 size={19} />
          {toast}
        </div>
      )}
      {search && (
        <Modal title="جست‌وجوی سریع" onClose={() => setSearch(false)}>
          <label className="ad-command-input">
            <Icons.Search size={20} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="محصول، سفارش، مشتری یا درخواست…"
              aria-label="جست‌وجوی سراسری"
            />
          </label>
          <div className="ad-search-results">
            {results.map((r) => (
              <Link href={r.href} key={r.href} onClick={() => setSearch(false)}>
                <div>
                  <strong>{r.name}</strong>
                  <small>{r.sub}</small>
                </div>
                <Icons.ArrowUpLeft size={17} />
              </Link>
            ))}
            {!results.length && <p>نتیجه‌ای پیدا نشد.</p>}
          </div>
          <div className="ad-quick-links">
            {canWrite(session.role, "products") && (
              <Link
                href="/adminpanel/products/create"
                onClick={() => setSearch(false)}
              >
                محصول جدید
              </Link>
            )}
            {canRead(session.role, "requests") && (
              <Link
                href="/adminpanel/requests"
                onClick={() => setSearch(false)}
              >
                درخواست‌ها
              </Link>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
