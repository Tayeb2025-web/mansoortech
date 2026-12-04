import { getSupabase } from "@/lib/supabase/client";
export async function uploadProductImage(file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  )
    throw new Error("تصویر JPG، PNG یا WebP کمتر از ۵ مگابایت انتخاب کنید.");
  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width * bitmap.height > 25000000)
      throw new Error("ابعاد تصویر بیش از اندازه بزرگ است.");
    const ratio = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    canvas
      .getContext("2d")!
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("تبدیل تصویر انجام نشد."))),
        "image/webp",
        0.88,
      ),
    );
    const {
      data: { session },
    } = await getSupabase().auth.getSession();
    if (!session) throw new Error("برای بارگذاری وارد حساب شوید.");
    const body = new FormData();
    body.set("file", blob, "product.webp");
    const response = await fetch(
      process.env.NEXT_PUBLIC_SUPABASE_URL +
        "/functions/v1/mansoortech-api?operation=upload",
      {
        method: "POST",
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
          Authorization: "Bearer " + session.access_token,
        },
        body,
      },
    );
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "بارگذاری انجام نشد.");
    return result as { url: string };
  } finally {
    bitmap.close();
  }
}
