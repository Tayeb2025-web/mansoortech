import { publicProducts } from "@/lib/product-repository";
import { readDatabase } from "@/lib/server/demo-store";
import { json } from "@/lib/server/api-utils";
export const dynamic = "force-dynamic";
export async function GET() {
  const db = await readDatabase();
  return json({ products: publicProducts(db), shipping: db.settings.shipping });
}
