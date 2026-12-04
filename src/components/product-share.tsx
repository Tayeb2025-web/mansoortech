"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Share, X } from "@/components/ui/icons";
import "./product-share.css";
import { productPath } from "@/lib/seo";

type ProductShareProps = {
  productId: string;
  productName: string;
};

export function ProductShare({ productId, productName }: ProductShareProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [nativeShare, setNativeShare] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [copying, setCopying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [position, setPosition] = useState({
    above: false,
    maxHeight: 440,
    left: 0,
  });

  function close(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  }

  function toggle() {
    if (open) {
      close(true);
      return;
    }
    // Always share this product's route, without search parameters or fragments.
    setUrl(new URL(productPath(productId), window.location.origin).href);
    setNativeShare(typeof navigator.share === "function");
    setCopied(false);
    setMessage("");
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;

    function positionPanel() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const below = window.innerHeight - rect.bottom - 28;
      const above = rect.top - 28;
      const showAbove = below < Math.min(above, 440);
      const panelWidth = Math.min(330, window.innerWidth - 40);
      const left = Math.max(
        20 - rect.left,
        Math.min(0, window.innerWidth - 20 - rect.left - panelWidth),
      );
      setPosition({
        above: showAbove,
        maxHeight: Math.max(0, showAbove ? above : below),
        left,
      });
    }

    function onPointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function onFocus(event: FocusEvent) {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    }

    positionPanel();
    const focusFrame = requestAnimationFrame(() =>
      firstLinkRef.current?.focus({ preventScroll: true }),
    );
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", positionPanel);
    window.addEventListener("scroll", positionPanel, { passive: true });
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", positionPanel);
      window.removeEventListener("scroll", positionPanel);
    };
  }, [open]);

  async function copyLink() {
    if (copying) return;
    setCopying(true);
    setMessage("");
    let success = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        success = true;
      }
    } catch {
      // Some browsers restrict clipboard access. Keep a selectable link fallback.
    }
    if (!success) {
      const input = linkRef.current;
      input?.focus({ preventScroll: true });
      input?.select();
      input?.setSelectionRange(0, url.length);
      try {
        success = !!input && document.execCommand("copy");
      } catch {
        success = false;
      }
    }
    setCopying(false);
    setCopied(success);
    setMessage(
      success
        ? "لینک محصول کپی شد."
        : "لینک انتخاب شده است؛ آن را دستی کپی کن.",
    );
  }

  async function shareWithDevice() {
    if (sharing || typeof navigator.share !== "function") return;
    setSharing(true);
    setMessage("");
    try {
      await navigator.share({
        title: `${productName} | منصورتک`,
        text: productName,
        url,
      });
      close(true);
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) {
        setMessage(
          "اشتراک‌گذاری دستگاه در دسترس نیست؛ از گزینه‌های بالا یا کپی لینک استفاده کن.",
        );
      }
    } finally {
      setSharing(false);
    }
  }

  const text = `${productName}\n${url}`;
  const platforms = [
    { name: "واتساپ", href: `https://wa.me/?text=${encodeURIComponent(text)}` },
    {
      name: "تلگرام",
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(productName)}`,
    },
    {
      name: "فیسبوک",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      name: "ایمیل",
      href: `mailto:?subject=${encodeURIComponent(`${productName} | منصورتک`)}&body=${encodeURIComponent(text)}`,
    },
  ];

  return (
    <div className="product-share" ref={rootRef}>
      <button
        className="product-share-trigger"
        type="button"
        ref={triggerRef}
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
      >
        <Share size={19} />
        <span>اشتراک گذاری</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="product-share-panel"
            id={`${id}-panel`}
            role="dialog"
            aria-labelledby={`${id}-title`}
            data-placement={position.above ? "above" : "below"}
            data-lenis-prevent
            style={{ maxHeight: position.maxHeight, left: position.left }}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : 4 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
          >
            <div className="product-share-heading">
              <div>
                <strong id={`${id}-title`}>
                  این انتخاب را به اشتراک بگذار
                </strong>
                <span dir="auto">{productName}</span>
              </div>
              <button
                type="button"
                aria-label="بستن اشتراک گذاری"
                onClick={() => close(true)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="product-share-platforms">
              {platforms.map((platform, index) => (
                <a
                  key={platform.name}
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={platform.href}
                  target={platform.name === "ایمیل" ? undefined : "_blank"}
                  rel={
                    platform.name === "ایمیل"
                      ? undefined
                      : "noopener noreferrer"
                  }
                  aria-label={`اشتراک گذاری در ${platform.name}`}
                >
                  {platform.name}
                </a>
              ))}
            </div>
            <label className="product-share-link" htmlFor={`${id}-link`}>
              <span>لینک مستقیم محصول</span>
              <input
                ref={linkRef}
                id={`${id}-link`}
                type="url"
                dir="ltr"
                value={url}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
              />
            </label>
            <button
              className="product-share-copy"
              type="button"
              disabled={copying}
              onClick={copyLink}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? "لینک کپی شد" : "کپی لینک"}
            </button>
            {nativeShare && (
              <button
                className="product-share-native"
                type="button"
                disabled={sharing}
                onClick={shareWithDevice}
              >
                <Share size={17} />
                {sharing ? "در حال باز کردن…" : "سایر برنامه‌ها"}
              </button>
            )}
            <p
              className="product-share-status"
              role="status"
              aria-live="polite"
            >
              {message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
