import { Suspense } from "react";
import { StoreProvider, StoreStatus } from "@/components/store-provider";
import { Navigation } from "@/components/navigation";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Footer } from "@/components/footer";
import { StoreContent } from "@/components/store-content";
import { getPublicProducts } from "@/lib/public-catalog";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialProducts = await getPublicProducts();
  return (
    <StoreProvider initialProducts={initialProducts}>
      <SmoothScroll />
      <Suspense>
        <Navigation />
      </Suspense>
      <StoreStatus />
      {children}
      <StoreContent />
      <Footer />
    </StoreProvider>
  );
}
