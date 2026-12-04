import { notFound } from "next/navigation";
import { ProductView } from "@/components/live-store";
import { getPublicProducts } from "@/lib/public-catalog";
import {
  productMetadata,
  productStructuredData,
  isIndexableProduct,
} from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
export const dynamicParams = false;
export async function generateStaticParams() {
  const products = await getPublicProducts();
  return products.map((p) => ({ id: p.id }));
}
export async function generateMetadata({ params }: { params: { id: string } }) {
  const product = (await getPublicProducts()).find((p) => p.id === params.id);
  if (!product) notFound();
  return productMetadata(product);
}
export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const product = (await getPublicProducts()).find((p) => p.id === params.id);
  if (!product) notFound();
  return (
    <main id="main-content" className="page-shell product-page">
      {isIndexableProduct(product) && (
        <JsonLd data={productStructuredData(product)} />
      )}
      <ProductView id={params.id} />
    </main>
  );
}
