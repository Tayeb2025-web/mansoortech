"use client";
import { usePathname } from "next/navigation";
import type { Entity } from "@/types/admin";
import { useStore } from "./store-provider";
export function StoreContent({
  entries: initialEntries,
  storeName: initialName,
  contact: initialContact,
}: {
  entries?: Entity[];
  storeName?: string;
  contact?: string;
}) {
  const store = useStore();
  const entries = store.content.length ? store.content : initialEntries || [];
  const storeName = store.settings?.storeName || initialName || "منصورتک";
  const contact = store.settings?.contact || initialContact || "";
  const address = store.settings?.address || "";
  const pathname = usePathname().replace(/\/$/, "") || "/";
  return (
    <>
      {entries
        .filter((c) => c.page === pathname)
        .map((c) => (
          <section
            key={c.id}
            className="section-shell"
            style={{ paddingBlock: 32 }}
          >
            <span className="eyebrow">{storeName}</span>
            <h2>{String(c.name)}</h2>
            <p style={{ whiteSpace: "pre-line", lineHeight: 2 }}>
              {String(c.body)}
            </p>
          </section>
        ))}
      {pathname === "/contact" && address && (
        <p className="section-shell" style={{ paddingBlock: 24 }}>
          نشانی فروشگاه: {address}
        </p>
      )}
      {pathname === "/contact" && contact && (
        <p className="section-shell" style={{ paddingBlock: 24 }}>
          تماس فروشگاه: <b dir="ltr">{contact}</b>
        </p>
      )}
    </>
  );
}
