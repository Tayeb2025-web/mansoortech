"use client";
import { useSearchParams } from "next/navigation";
import { AdminPage } from "./page-router";
export function AdminRoute() {
  const params = useSearchParams();
  return (
    <AdminPage
      key={params.get("view") || "dashboard"}
      path={(params.get("view") || "dashboard").split("/").filter(Boolean)}
      clone={params.get("clone") || undefined}
    />
  );
}
