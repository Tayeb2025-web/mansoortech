"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
export function adminHref(href: string) {
  if (
    !href.startsWith("/adminpanel") ||
    href.startsWith("/adminpanel/login") ||
    href.startsWith("/adminpanel/setup") ||
    href.startsWith("/adminpanel/?")
  )
    return href;
  const [path, query] = href.split("?");
  const params = new URLSearchParams(query);
  params.set(
    "view",
    path.replace(/^\/adminpanel\/?/, "").replace(/\/$/, "") || "dashboard",
  );
  return `/adminpanel/?${params}`;
}
export function AdminLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      href={typeof props.href === "string" ? adminHref(props.href) : props.href}
    />
  );
}
export function useAdminPathname() {
  const path = usePathname();
  const params = useSearchParams();
  return path.replace(/\/$/, "") === "/adminpanel"
    ? `/adminpanel/${params.get("view") || "dashboard"}`
    : path;
}
export function useAdminRouter() {
  const router = useRouter();
  return {
    ...router,
    push: (url: string) => router.push(adminHref(url)),
    replace: (url: string) => router.replace(adminHref(url)),
  };
}
