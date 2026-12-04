import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
export async function GET(_: Request, { params }: { params: { id: string } }) {
  if (!/^[a-f0-9-]{36}\.webp$/.test(params.id))
    return new NextResponse(null, { status: 404 });
  try {
    const root = path.join(
      process.env.MANSOORTECH_DATA_DIR || path.join(process.cwd(), ".data"),
      "media",
    );
    const file = await readFile(path.join(root, params.id));
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
