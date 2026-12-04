import "server-only";
import { cache } from "react";
import type { Product } from "./products";

/** Public catalog only: never use a service key or include private admin data. */
export const getPublicProducts = cache(async (): Promise<Product[]> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Public catalog configuration is missing.");
  const response = await fetch(`${url}/functions/v1/mansoortech-api`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key },
    body: JSON.stringify({ operation: "catalog" }),
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw new Error(`Public catalog unavailable (${response.status}).`);
  const data = await response.json();
  if (!Array.isArray(data.products))
    throw new Error("Invalid public catalog response.");
  return data.products;
});
