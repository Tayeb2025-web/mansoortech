"use client";
import { AdminLink as Link } from "./routing";
import { useAdmin } from "./provider";
import { canRead, modules } from "@/lib/admin-config";
import dynamic from "next/dynamic";
import { Empty, Skeleton } from "./shared";

const Dashboard = dynamic(
  () => import("./dashboard").then((m) => m.Dashboard),
  { loading: () => <Skeleton /> },
);
const ProductsList = dynamic(
  () => import("./products").then((m) => m.ProductsList),
  { loading: () => <Skeleton /> },
);
const ProductForm = dynamic(
  () => import("./products").then((m) => m.ProductForm),
  { loading: () => <Skeleton /> },
);
const ProductDetailAdmin = dynamic(
  () => import("./products").then((m) => m.ProductDetailAdmin),
  { loading: () => <Skeleton /> },
);
const Inventory = dynamic(
  () => import("./inventory").then((m) => m.Inventory),
  { loading: () => <Skeleton /> },
);
const EntitiesPage = dynamic(
  () => import("./entities").then((m) => m.EntitiesPage),
  { loading: () => <Skeleton /> },
);
const OrdersPage = dynamic(() => import("./orders").then((m) => m.OrdersPage), {
  loading: () => <Skeleton />,
});
const PackingLabels = dynamic(
  () => import("./packing-labels").then((m) => m.PackingLabels),
  { loading: () => <Skeleton /> },
);
const PaymentsPage = dynamic(
  () => import("./orders").then((m) => m.PaymentsPage),
  { loading: () => <Skeleton /> },
);
const InvoicesPage = dynamic(
  () => import("./orders").then((m) => m.InvoicesPage),
  { loading: () => <Skeleton /> },
);
const AccountingPage = dynamic(
  () => import("./system").then((m) => m.AccountingPage),
  { loading: () => <Skeleton /> },
);
const AuditPage = dynamic(() => import("./system").then((m) => m.AuditPage), {
  loading: () => <Skeleton />,
});
const SettingsPage = dynamic(
  () => import("./system").then((m) => m.SettingsPage),
  { loading: () => <Skeleton /> },
);
export function AdminPage({ path, clone }: { path: string[]; clone?: string }) {
  const { state, session } = useAdmin();
  if (!state) return null;
  const [module = "dashboard", id, sub] = path;
  if (!canRead(session.role, module === "security" ? "security/logs" : module))
    return <Empty text="این بخش برای نقش شما در دسترس نیست." />;
  if (module === "dashboard") return <Dashboard />;
  if (module === "products") {
    if (id === "create")
      return (
        <ProductForm
          product={
            clone ? state.products.find((p) => p.id === clone) : undefined
          }
          clone={Boolean(clone)}
        />
      );
    if (sub === "edit") {
      const product = state.products.find((p) => p.id === id);
      return product ? (
        <ProductForm product={product} />
      ) : (
        <Empty text="محصول پیدا نشد." />
      );
    }
    return id ? <ProductDetailAdmin id={id} /> : <ProductsList />;
  }
  if (module === "inventory")
    return <Inventory sub={id} id={id === "devices" ? sub : undefined} />;
  if (module === "orders")
    return id === "labels" ? <PackingLabels /> : <OrdersPage id={id} />;
  if (module === "payments") return <PaymentsPage />;
  if (module === "invoices") return <InvoicesPage id={id} />;
  if (module === "accounting") return <AccountingPage />;
  if (module === "settings") return <SettingsPage />;
  if (module === "security") return <AuditPage />;
  if (modules[module]) return <EntitiesPage module={module} recordId={id} />;
  return (
    <>
      <Empty text="صفحه پیدا نشد." />
      <Link className="ad-button" href="/adminpanel/dashboard">
        بازگشت به داشبورد
      </Link>
    </>
  );
}
