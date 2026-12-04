import type { MetadataRoute } from "next";
import { getPublicProducts } from "@/lib/public-catalog";
import { absoluteUrl, productPath, isIndexableProduct } from "@/lib/seo";

export const dynamic = "force-static";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getPublicProducts();
  return [
    "/",
    "/shop/",
    "/brands/",
    "/offers/",
    "/about/",
    "/contact/",
    "/support/",
    "/custom-build/",
    ...products.filter(isIndexableProduct).map((p) => productPath(p.id)),
  ].map((path) => ({ url: absoluteUrl(path) }));
}
