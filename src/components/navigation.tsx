"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, ShoppingBag, Menu, X, UserRound } from "@/components/ui/icons";
import { Brand } from "./ui";
import { productPath } from "@/lib/seo";
import { useStore } from "./store-provider";
import { getSupabase } from "@/lib/supabase/client";
import "./navigation.css";

const links = [
  ["خانه", "/"],
  ["لپ‌تاپ‌ها", "/shop"],
  ["گیمینگ", "/shop?use=gaming"],
  ["لوازم جانبی", "/shop?category=accessory"],
  ["پیشنهادها", "/offers"],
  ["درباره ما", "/about"],
] as const;

function HeaderLinks() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const params = useSearchParams();
  return (
    <nav className="mt-header-links" aria-label="منوی اصلی">
      {links.map(([label, href]) => {
        const [route, query] = href.split("?");
        const target = new URLSearchParams(query);
        const active =
          path === route &&
          (query
            ? Array.from(target).every(
                ([key, value]) => params.get(key) === value,
              )
            : route !== "/shop" ||
              (params.get("use") !== "gaming" &&
                params.get("category") !== "accessory"));
        return (
          <Link
            key={href}
            href={href}
            className={active ? "is-active" : ""}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Navigation() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const reduced = useReducedMotion();
  const { count, products } = useStore();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [hasSession, setHasSession] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let alive = true;
    const client = getSupabase();
    void client.auth.getSession().then(({ data }) => {
      if (alive) setHasSession(Boolean(data.session));
    });
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (alive) setHasSession(Boolean(session));
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);
  const profileHref = hasSession ? "/account" : "/login";
  const profileLabel = hasSession ? "حساب کاربری" : "ورود و ثبت‌نام";
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [path]);
  useEffect(() => {
    if (!menu && !search) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => {
      (search
        ? dialog.current?.querySelector<HTMLInputElement>("input")
        : dialog.current?.querySelector<HTMLElement>("button,a")
      )?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        setSearch(false);
      }
      if (e.key === "Tab") {
        const nodes =
          dialog.current?.querySelectorAll<HTMLElement>("a,button,input");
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
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      (search ? searchButton : menuButton).current?.focus();
    };
  }, [menu, search]);
  const results = products
    .filter((p) =>
      `${p.brand} ${p.name} ${p.cpu}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .slice(0, 5);
  const close = () => {
    setMenu(false);
    setSearch(false);
  };
  return (
    <>
      <header
        className="navigation mt-header navigation-visible"
        aria-hidden={false}
      >
        <div className="mt-header-bar">
          <Link
            href="/"
            className="mt-header-brand"
            aria-label="منصورتک MANSOORTECH، صفحه اصلی"
          >
            <Brand />
          </Link>
          <Suspense
            fallback={
              <nav className="mt-header-links" aria-label="منوی اصلی">
                {links.map(([label, href]) => (
                  <Link key={href} href={href}>
                    {label}
                  </Link>
                ))}
              </nav>
            }
          >
            <HeaderLinks />
          </Suspense>
          <div className="mt-header-tools">
            <div className="mt-header-actions">
              <Link
                href={profileHref}
                className={`mt-header-icon profile-button ${["/login", "/register", "/account"].includes(path) ? "is-active" : ""}`}
                aria-label={profileLabel}
                title={profileLabel}
                aria-current={path === profileHref ? "page" : undefined}
              >
                <UserRound size={19} />
              </Link>
              <button
                ref={searchButton}
                type="button"
                className="mt-header-icon"
                aria-label="جستجوی محصولات"
                aria-haspopup="dialog"
                aria-expanded={search}
                aria-controls={search ? "mt-header-dialog" : undefined}
                onClick={() => {
                  setMenu(false);
                  setSearch(true);
                  setQuery("");
                }}
              >
                <Search size={19} />
              </button>
              <Link
                href="/cart"
                className="mt-header-icon mt-header-cart cart-button"
                aria-label={`سبد خرید، ${count} محصول`}
              >
                <ShoppingBag size={19} />
                {count > 0 && <span className="mt-header-count">{count}</span>}
              </Link>
            </div>
            <Link className="mt-header-contact" href="/contact">
              <span>مشاوره خرید</span>
            </Link>
            <button
              ref={menuButton}
              type="button"
              className="mt-header-icon mt-header-menu"
              aria-label="باز کردن منو"
              aria-haspopup="dialog"
              aria-expanded={menu}
              aria-controls={menu ? "mt-header-dialog" : undefined}
              onClick={() => {
                setSearch(false);
                setMenu(true);
              }}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {(menu || search) && (
          <motion.div
            className={`mt-header-overlay ${menu ? "mt-header-overlay-menu" : ""}`}
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            onClick={close}
          >
            <motion.div
              id="mt-header-dialog"
              ref={dialog}
              role="dialog"
              aria-modal="true"
              aria-label={search ? "جستجوی محصولات" : "منوی سایت"}
              className={`mt-header-dialog ${menu ? "mt-header-drawer" : "mt-header-search-dialog"}`}
              initial={
                reduced ? false : menu ? { x: "100%" } : { y: -18, scale: 0.98 }
              }
              animate={{ x: 0, y: 0, scale: 1 }}
              exit={
                reduced
                  ? undefined
                  : menu
                    ? { x: "100%" }
                    : { y: -12, opacity: 0 }
              }
              transition={{
                type: "tween",
                duration: reduced ? 0 : 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="mt-header-icon mt-header-close"
                aria-label="بستن"
                type="button"
                onClick={close}
              >
                <X size={20} />
              </button>
              {search ? (
                <>
                  <span className="mt-header-eyebrow">پیدا کن. انتخاب کن.</span>
                  <h2>همراه بعدی تو چیست؟</h2>
                  <p className="mt-header-dialog-description">
                    با نام برند، مدل یا پردازنده جستجو کن.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      close();
                      router.push(
                        `/shop?q=${encodeURIComponent(query.trim())}`,
                      );
                    }}
                  >
                    <label className="mt-header-search-field">
                      <Search size={21} />
                      <input
                        aria-label="نام یا مشخصات محصول"
                        placeholder="برند، مدل یا پردازنده…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="mt-header-icon"
                        aria-label="نمایش نتایج"
                      >
                        <span>جستجو</span>
                      </button>
                    </label>
                  </form>
                  <div className="search-results mt-header-search-results">
                    {results.map((p) => (
                      <Link key={p.id} href={productPath(p.id)} onClick={close}>
                        <span>
                          <small dir="ltr">{p.brand}</small>
                          <strong dir="ltr">{p.name}</strong>
                        </span>
                      </Link>
                    ))}
                    {!results.length && (
                      <p>محصولی پیدا نشد. نام دیگری امتحان کن.</p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href="/"
                    className="mt-header-drawer-brand"
                    onClick={close}
                    aria-label="منصورتک MANSOORTECH، صفحه اصلی"
                  >
                    <Brand />
                  </Link>
                  <span className="mt-header-eyebrow">مسیر انتخاب تو</span>
                  <nav
                    className="mt-header-drawer-links"
                    aria-label="منوی موبایل"
                  >
                    {[
                      ...links,
                      ["برندها", "/brands"],
                      ["گارانتی و پشتیبانی", "/support"],
                    ].map(([label, href]) => (
                      <Link key={href} href={href} onClick={close}>
                        {label}
                      </Link>
                    ))}
                  </nav>
                  <div className="mt-header-drawer-bottom">
                    <Link
                      href="/contact"
                      className="mt-header-contact"
                      onClick={close}
                    >
                      مشاوره خرید
                    </Link>
                    <Link
                      href={profileHref}
                      className="mt-header-drawer-account"
                      onClick={close}
                    >
                      <UserRound size={18} /> {profileLabel}
                    </Link>
                    <small>قدرت برای پیشرفت. تخصص برای انتخاب.</small>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
