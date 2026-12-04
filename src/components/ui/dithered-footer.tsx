"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ArrowDown } from "./icons";
import "./dithered-footer.css";

export type FooterLink = { label: string; href: string };
export type FooterColumn = { title: string; links: FooterLink[] };
export type FooterSocial = { label: string; href: string; icon: ReactNode };
export type DitheredFooterProps = {
  brand?: string;
  brandHref?: string;
  brandLogo?: ReactNode;
  wordmark?: string;
  tagline?: string;
  location?: string;
  contact?: string;
  introAction?: FooterLink;
  columns?: FooterColumn[];
  socials?: FooterSocial[];
  legal?: FooterLink[];
  copyright?: string;
  status?: FooterLink | null;
  accent?: string;
  onSubscribe?: (email: string) => void | Promise<void>;
};

// Original SVG noise mask from the supplied footer reference.
const DITHER =
  "url('data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27360%27%20height%3D%27240%27%3E%3Cdefs%3E%3ClinearGradient%20id%3D%27g%27%20x1%3D%270%27%20y1%3D%270%27%20x2%3D%270%27%20y2%3D%271%27%3E%3Cstop%20offset%3D%270.04%27%20stop-color%3D%27%23000%27%2F%3E%3Cstop%20offset%3D%270.96%27%20stop-color%3D%27%23fff%27%2F%3E%3C%2FlinearGradient%3E%3Cfilter%20id%3D%27f%27%20x%3D%270%27%20y%3D%270%27%20width%3D%27100%25%27%20height%3D%27100%25%27%20color-interpolation-filters%3D%27sRGB%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%270.45%27%20numOctaves%3D%272%27%20seed%3D%277%27%20stitchTiles%3D%27stitch%27%20result%3D%27n%27%2F%3E%3CfeColorMatrix%20in%3D%27n%27%20type%3D%27matrix%27%20values%3D%271%200%200%200%200%201%200%200%200%200%201%200%200%200%200%200%200%200%200%201%27%20result%3D%27ng%27%2F%3E%3CfeComposite%20in%3D%27SourceGraphic%27%20in2%3D%27ng%27%20operator%3D%27arithmetic%27%20k2%3D%270.5%27%20k3%3D%270.5%27%20result%3D%27s%27%2F%3E%3CfeComponentTransfer%20in%3D%27s%27%20result%3D%27t%27%3E%3CfeFuncR%20type%3D%27discrete%27%20tableValues%3D%270%201%27%2F%3E%3C%2FfeComponentTransfer%3E%3CfeColorMatrix%20in%3D%27t%27%20type%3D%27matrix%27%20values%3D%270%200%200%200%201%200%200%200%200%200.5%200%200%200%200%200%201%200%200%200%200%27%2F%3E%3C%2Ffilter%3E%3C%2Fdefs%3E%3Crect%20width%3D%27100%25%27%20height%3D%27100%25%27%20fill%3D%27url%28%23g%29%27%20filter%3D%27url%28%23f%29%27%2F%3E%3C%2Fsvg%3E')";

export default function DitheredFooter({
  brand = "منصورتک",
  brandHref = "/",
  brandLogo,
  wordmark = "mansoortech",
  tagline = "قدرت برای پیشرفت. تخصص برای انتخاب.",
  location,
  contact,
  introAction,
  columns = [],
  socials = [],
  legal = [],
  copyright = `© ${new Date().getFullYear()} ${brand}`,
  status = null,
  accent = "#164d3a",
  onSubscribe,
}: DitheredFooterProps) {
  const pathname = usePathname();
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const band = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLParagraphElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    let cancelled = false;
    let refreshFrame = 0;
    let cleanup = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || !band.current || !mark.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.fromTo(
            mark.current,
            { yPercent: 30 },
            {
              yPercent: 0,
              ease: "none",
              scrollTrigger: {
                trigger: band.current,
                start: "top bottom",
                end: "bottom bottom",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            },
          );
        });
        // The shared footer survives navigation; its scroll positions must follow
        // the new page, filters, late content and loaded fonts.
        const refresh = () => {
          if (cancelled) return;
          cancelAnimationFrame(refreshFrame);
          refreshFrame = requestAnimationFrame(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        };
        const observer = new ResizeObserver(refresh);
        observer.observe(document.body);
        void document.fonts.ready.then(refresh);
        refresh();
        cleanup = () => {
          observer.disconnect();
          cancelAnimationFrame(refreshFrame);
          media.revert();
        };
      },
    );
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [pathname, wordmark]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onSubscribe || state === "sending") return;
    setState("sending");
    try {
      await onSubscribe(email.trim());
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  }

  function onMove(event: PointerEvent<HTMLDivElement>) {
    if (
      event.pointerType !== "mouse" ||
      !field.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const element = field.current;
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left,
      y = event.clientY - rect.top;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      element.style.setProperty("--df-x", `${x}px`);
      element.style.setProperty("--df-y", `${y}px`);
      element.classList.add("df-lit");
    });
  }
  function onLeave() {
    cancelAnimationFrame(frame.current);
    field.current?.classList.remove("df-lit");
  }
  function toTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
    const destination = document.getElementById("main-content");
    if (destination) {
      const hadTabIndex = destination.hasAttribute("tabindex");
      if (!hadTabIndex) destination.setAttribute("tabindex", "-1");
      destination.focus({ preventScroll: true });
      if (!hadTabIndex)
        destination.addEventListener(
          "blur",
          () => destination.removeAttribute("tabindex"),
          { once: true },
        );
    }
  }

  return (
    <footer
      id="site-footer"
      className="dithered-footer"
      style={{ "--df-accent": accent, "--df-dither": DITHER } as CSSProperties}
    >
      <div className="df-content">
        <div className="df-intro">
          <Link
            href={brandHref}
            className="df-brand-link"
            aria-label={`${brand} MANSOORTECH، صفحهٔ اصلی`}
          >
            {brandLogo || brand}
          </Link>
          <p className="df-tagline">{tagline}</p>
          {location && <p className="df-location">{location}</p>}
          {introAction && (
            <Link href={introAction.href} className="df-intro-action">
              {introAction.label}
            </Link>
          )}
          {onSubscribe && (
            <form className="df-subscribe" onSubmit={submit}>
              <label htmlFor={emailId}>
                از تازه‌ها و پیشنهادهای منصورتک باخبر شو
              </label>
              <div className="df-subscribe-controls">
                <input
                  id={emailId}
                  type="email"
                  dir="ltr"
                  required
                  autoComplete="email"
                  value={email}
                  disabled={state === "sending"}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setState("idle");
                  }}
                />
                <button disabled={state === "sending"} type="submit">
                  {state === "sending" ? "در حال ثبت…" : "عضویت"}
                </button>
              </div>
              <p role="status">
                {state === "done"
                  ? "ایمیل شما ثبت شد."
                  : state === "error"
                    ? "ثبت انجام نشد؛ دوباره تلاش کن."
                    : ""}
              </p>
            </form>
          )}
        </div>
        {columns.map((column) => (
          <nav
            className="df-column"
            key={column.title}
            aria-label={column.title}
          >
            <h3>{column.title}</h3>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div
        className="df-band"
        ref={band}
        aria-hidden="true"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div ref={field} className="df-field">
          <div className="df-dots" />
        </div>
        <p className="df-mark" ref={mark} dir="ltr">
          {wordmark}
        </p>
      </div>
      <div className="df-bottom">
        <div className="df-bottom-inner">
          <div className="df-legal">
            <p>{copyright}</p>
            {legal.map((link) => (
              <Link key={link.label} href={link.href}>
                {link.label}
              </Link>
            ))}
            {status && (
              <Link href={status.href} className="df-status">
                <span aria-hidden="true" />
                {status.label}
              </Link>
            )}
            {contact && <span dir="auto">{contact}</span>}
          </div>
          <div className="df-actions">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className="df-social"
                target="_blank"
                rel="noopener noreferrer"
              >
                {social.icon}
              </a>
            ))}
            {socials.length > 0 && (
              <span className="df-divider" aria-hidden="true" />
            )}
            <button type="button" className="df-to-top" onClick={toTop}>
              بازگشت به بالا
              <ArrowDown size={16} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
export { DitheredFooter };
