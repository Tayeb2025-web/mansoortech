import { getSupabase } from "@/lib/supabase/client";
import type { Product } from "@/lib/products";
import type { Entity, Settings } from "@/types/admin";
export type StoreData = {
  products: Product[];
  shipping: number;
  brands: Entity[];
  content: Entity[];
  settings: Settings;
  revision: number;
};
export class CloudError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function cloudRequest<T>(
  operation: string,
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const sb = getSupabase();
  const {
    data: { session },
  } = await sb.auth.getSession();
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/mansoortech-api`,
    {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
      body: JSON.stringify({ operation, data }),
      cache: "no-store",
    },
  );
  let result;
  try {
    result = await response.json();
  } catch {
    throw new CloudError(
      "پاسخ سرور معتبر نیست؛ اتصال اینترنت را بررسی کنید.",
      response.status,
    );
  }
  if (!response.ok)
    throw new CloudError(
      result.error || "ارتباط با Supabase برقرار نشد.",
      response.status,
    );
  return result as T;
}
export const storeService = {
  load: (signal?: AbortSignal) =>
    cloudRequest<StoreData>("catalog", undefined, signal),
  order: (data: unknown) =>
    cloudRequest<{ id: string; total: number }>("checkout", data),
  request: (data: unknown) =>
    cloudRequest<{ id: string }>("consultation", data),
};
