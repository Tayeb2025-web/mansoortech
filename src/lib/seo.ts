import type { Metadata } from "next";
import type { Product } from "./products";

export const siteUrl = "https://higgsrad.ir";
export const siteName = "منصورتک";
export const siteDescription =
  "لپ‌تاپ‌های اقتصادی و لوازم جانبی از برندهای Dell، HP، Apple و Lenovo در افغانستان؛ مقایسه مشخصات، قیمت به افغانی و مشاوره انتخاب در منصورتک.";
export const productPath = (id: string) =>
  `/products/${encodeURIComponent(id)}/`;
export const absoluteUrl = (path: string) => new URL(path, siteUrl).href;
export const privateRobots: Metadata["robots"] = { index: false, follow: true };

// Existing throwaway catalog entry; keep it usable without publishing it to search.
export const isIndexableProduct = (product: Product) => product.id !== "test";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  image = "/images/og-mansoortech.jpg",
): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "fa_AF",
      siteName,
      title: `${title} | ${siteName}`,
      description,
      url,
      images: [{ url: absoluteUrl(image), alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteName}`,
      description,
      images: [absoluteUrl(image)],
    },
  };
}

export function productMetadata(product: Product): Metadata {
  const title = `${product.brand} ${product.name}`;
  return {
    ...pageMetadata(
      title,
      `${product.description} ${product.category === "laptop" ? `رم ${product.ram} گیگابایت، حافظه ${product.storage} گیگابایت؛ ` : ""}مشخصات و وضعیت دستگاه را در منصورتک بررسی کنید.`,
      productPath(product.id),
      product.image,
    ),
    ...(!isIndexableProduct(product) ? { robots: privateRobots } : {}),
  };
}

// Demo prices are deliberately not advertised as real merchant offers.
export function productStructuredData(product: Product) {
  const url = absoluteUrl(productPath(product.id));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        url,
        name: product.name,
        description: product.description,
        image: Array.from(
          new Set([product.image, ...(product.gallery || [])]),
        ).map(absoluteUrl),
        brand: { "@type": "Brand", name: product.brand },
        category: product.category === "laptop" ? "لپ‌تاپ" : "لوازم جانبی",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "خانه",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "محصولات",
            item: absoluteUrl("/shop/"),
          },
          { "@type": "ListItem", position: 3, name: product.name, item: url },
        ],
      },
    ],
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
