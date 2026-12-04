import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getSession, assertDemoRequest } from "@/lib/server/admin-auth";
import { apiError, json } from "@/lib/server/api-utils";
import { canWrite } from "@/lib/admin-config";
export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    assertDemoRequest(request);
    const s = getSession();
    if (!s || !canWrite(s.role, "products"))
      return json({ error: "اجازه بارگذاری تصویر ندارید." }, 403);
    if (Number(request.headers.get("content-length") || 0) > 5500000)
      throw new Error("تصویر باید کوچک‌تر از ۵ مگابایت باشد.");
    const form = await request.formData();
    const file = form.get("file");
    if (
      !(file instanceof File) ||
      !file.type.match(/^image\/(jpeg|png|webp)$/) ||
      file.size > 5000000
    )
      throw new Error("فایل JPG، PNG یا WebP تا ۵ مگابایت انتخاب کنید.");
    const buffer = await sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 20000000,
    })
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toBuffer();
    const root = path.join(
      process.env.MANSOORTECH_DATA_DIR || path.join(process.cwd(), ".data"),
      "media",
    );
    await mkdir(root, { recursive: true });
    const name = `${randomUUID()}.webp`;
    await writeFile(path.join(root, name), buffer);
    return json({ url: `/api/store/media/${name}` });
  } catch (e) {
    return apiError(e);
  }
}
