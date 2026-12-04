import { Suspense } from "react";
import { LiveProduct } from "@/components/live-store";
import { privateRobots } from "@/lib/seo";
export const metadata = {
  title: "محصول",
  robots: privateRobots,
  alternates: { canonical: null },
};
export default function Product() {
  return (
    <main id="main-content" className="page-shell product-page">
      <Suspense fallback={<p>در حال دریافت محصول…</p>}>
        <LiveProduct />
      </Suspense>
    </main>
  );
}
